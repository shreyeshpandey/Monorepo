require('dotenv').config();
const fastify = require('fastify')({ logger: true });
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
const { transcribeAudio } = require('./services/stt');
const AudioBuffer = require('./services/audioBuffer');

// --- Session Store ---
// Map<sessionId, { dashboard: ws | null, agent: ws | null, transcript: string[], audioBuffer: AudioBuffer }>
const sessions = new Map();

// --- Utility: Convert PCM to WAV ---
function convertPCMtoWAV(pcmBuffer, sampleRate, channels) {
  const dataLength = pcmBuffer.length;
  const headerLength = 44;
  const buffer = Buffer.alloc(headerLength + dataLength);

  // WAV Header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20);  // AudioFormat (1 = PCM)
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * 2, 28); // ByteRate
  buffer.writeUInt16LE(channels * 2, 32); // BlockAlign
  buffer.writeUInt16LE(16, 34); // BitsPerSample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataLength, 40);

  // Copy PCM data
  pcmBuffer.copy(buffer, headerLength);

  return buffer;
}

// --- HTTP Server ---
fastify.get('/', async (request, reply) => {
  return { status: 'ok', service: 'headless-copilot-backend' };
});

// --- WebSocket Server ---
const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', (ws, request) => {
  ws.on('error', console.error);

  let clientType = null;
  let currentSessionId = null;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      // --- 1. Identification ---
      if (data.type === 'IDENTIFY') {
        clientType = data.role; // 'dashboard' or 'agent'
        currentSessionId = data.sessionId || 'default-session'; // MVP: simplified session

        if (!sessions.has(currentSessionId)) {
          sessions.set(currentSessionId, {
            dashboard: null,
            agent: null,
            transcript: [],
            audioBuffer: new AudioBuffer({ maxDurationMs: 10000 }) // 10 seconds
          });
        }
        const session = sessions.get(currentSessionId);

        if (clientType === 'dashboard') {
          session.dashboard = ws;
          console.log(`Dashboard connected to session: ${currentSessionId}`);
        } else if (clientType === 'agent') {
          session.agent = ws;
          console.log(`Agent connected to session: ${currentSessionId}`);
        }
      }

      // --- 2. Routing Logic ---
      if (!currentSessionId || !sessions.has(currentSessionId)) return;
      const session = sessions.get(currentSessionId);

      switch (data.type) {
        case 'START_CAPTURE':
          if (session.agent && session.agent.readyState === WebSocket.OPEN) {
            session.agent.send(JSON.stringify({ type: 'START_CAPTURE' }));
            console.log(`Sent START_CAPTURE to agent in session ${currentSessionId}`);
          }
          break;

        case 'STOP_CAPTURE':
          if (session.agent && session.agent.readyState === WebSocket.OPEN) {
            session.agent.send(JSON.stringify({ type: 'STOP_CAPTURE' }));
            console.log(`Sent STOP_CAPTURE to agent in session ${currentSessionId}`);
          }
          break;

        case 'AUDIO_CHUNK':
          // Add chunk to audio buffer
          session.audioBuffer.addChunk(data.payload);

          // Check if we have enough audio to transcribe (10 seconds worth)
          if (session.audioBuffer.shouldFlush()) {
            const audioBuffer = session.audioBuffer.flush();
            console.log(`Processing ${audioBuffer.length} bytes of audio for transcription...`);

            // Convert raw PCM to WAV format (Whisper requires proper audio format)
            const wavBuffer = convertPCMtoWAV(audioBuffer, 16000, 1);

            //Transcribe audio asynchronously (don't block WebSocket)
            transcribeAudio(wavBuffer, 'wav')
              .then(transcript => {
                if (transcript && transcript.length > 0) {
                  console.log(`📝 Transcript: "${transcript}"`);
                  session.transcript.push(transcript);

                  // Send transcript to dashboard for display
                  if (session.dashboard && session.dashboard.readyState === WebSocket.OPEN) {
                    session.dashboard.send(JSON.stringify({
                      type: 'TRANSCRIPT_UPDATE',
                      text: transcript
                    }));
                  }

                  // TODO: Step 3 - Check if we should trigger LLM
                } else {
                  console.log('Transcription returned empty (silence detected)');
                }
              })
              .catch(err => {
                console.error('❌ Transcription failed:', err.message);
              });
          }
          break;


        case 'TRANSCRIPT_UPDATE':
          // If Agent sends raw transcript (if local STT)
          if (session.dashboard) {
            session.dashboard.send(JSON.stringify(data));
          }
          break;
      }

    } catch (e) {
      console.error('Failed to parse message', e);
    }
  });

  ws.on('close', () => {
    if (currentSessionId && sessions.has(currentSessionId)) {
      const session = sessions.get(currentSessionId);
      if (clientType === 'dashboard') session.dashboard = null;
      if (clientType === 'agent') session.agent = null;
      console.log(`${clientType} disconnected from session ${currentSessionId}`);
    }
  });
});

// --- Integrate WS with Fastify ---
fastify.server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

// --- Start Server ---
const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
