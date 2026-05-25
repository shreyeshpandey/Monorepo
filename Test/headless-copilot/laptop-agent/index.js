require('dotenv').config();
const WebSocket = require('ws');
const record = require('node-record-lpcm16');
const fs = require('fs');

const WS_URL = process.env.WS_URL || 'ws://localhost:3000';
const SESSION_ID = process.env.SESSION_ID || 'default-session';

let ws;
let recordingStream = null;
let isRecording = false;

function connect() {
    console.log(`Connecting to ${WS_URL}...`);
    ws = new WebSocket(WS_URL);

    ws.on('open', () => {
        console.log('Connected to Backend');
        // Identify as Agent
        ws.send(JSON.stringify({
            type: 'IDENTIFY',
            role: 'agent',
            sessionId: SESSION_ID
        }));
    });

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            console.log('Received:', message.type);

            switch (message.type) {
                case 'START_CAPTURE':
                    startCapture();
                    break;
                case 'STOP_CAPTURE':
                    stopCapture();
                    break;
            }
        } catch (e) {
            console.error('Error parsing message:', e);
        }
    });

    ws.on('close', () => {
        console.log('Disconnected. Reconnecting in 3s...');
        stopCapture();
        setTimeout(connect, 3000);
    });

    ws.on('error', (err) => {
        console.error('WebSocket error:', err.message);
        ws.close();
    });
}

function startCapture() {
    if (isRecording) {
        console.log('Already recording.');
        return;
    }
    console.log('Starting Real Audio Capture...');
    isRecording = true;

    try {
        // Configure audio recording with SoX
        recordingStream = record.record({
            sampleRate: 16000,      // 16kHz optimal for speech
            channels: 1,            // Mono
            threshold: 0,           // No silence detection
            verbose: false,         // Suppress SoX logs
            recorder: 'sox',        // Use SoX explicitly
            device: null            // Use system default device
        }).stream();

        let chunkCount = 0;

        recordingStream.on('data', (chunk) => {
            if (ws && ws.readyState === WebSocket.OPEN) {
                // Send audio chunk as base64 JSON
                ws.send(JSON.stringify({
                    type: 'AUDIO_CHUNK',
                    payload: chunk.toString('base64')
                }));

                chunkCount++;
                if (chunkCount % 50 === 0) {
                    console.log(`Captured ${chunkCount} audio chunks...`);
                }
            }
        });

        recordingStream.on('error', (err) => {
            console.error('Recording error:', err);
            console.error('Make sure SoX is installed and in your PATH');
            stopCapture();
        });

        console.log('Real audio capture started. Listening to system audio...');

    } catch (err) {
        console.error('Failed to start recording:', err);
        console.error('Ensure SoX is installed: https://sourceforge.net/projects/sox/');
        isRecording = false;
    }
}

function stopCapture() {
    if (!isRecording) return;
    console.log('Stopping Audio Capture...');

    if (recordingStream) {
        // Stop the SoX recording process
        record.stop();
        recordingStream = null;
    }
    isRecording = false;
    console.log('Audio capture stopped.');
}

// Start Client
connect();
