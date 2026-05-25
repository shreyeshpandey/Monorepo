const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Transcribe audio buffer using OpenAI Whisper API
 * @param {Buffer} audioBuffer - Raw audio data
 * @param {string} format - Audio format (e.g., 'wav', 'mp3')
 * @returns {Promise<string>} - Transcribed text
 */
async function transcribeAudio(audioBuffer, format = 'wav') {
    try {
        // Whisper requires a file, so we write to a temp file
        const tempFilePath = path.join(__dirname, `temp_audio_${Date.now()}.${format}`);
        fs.writeFileSync(tempFilePath, audioBuffer);

        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(tempFilePath),
            model: 'whisper-1',
            language: 'en',
            response_format: 'text'
        });

        // Clean up temp file
        fs.unlinkSync(tempFilePath);

        return transcription.trim();
    } catch (error) {
        console.error('STT Error:', error.message);
        throw error;
    }
}

module.exports = { transcribeAudio };
