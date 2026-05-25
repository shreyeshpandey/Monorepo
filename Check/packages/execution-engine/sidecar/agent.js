/**
 * Telemetry Sidecar Agent
 *
 * Runs inside the candidate's container alongside their shell session.
 * Streams file change events, terminal commands, and test outputs
 * to the platform API via WebSocket.
 *
 * This file is copied into the workspace container at build time.
 */

const { execSync } = require('child_process');
const WebSocket = require('ws');
const { watch } = require('fs');
const path = require('path');
const readline = require('readline');

const SESSION_ID = process.env.SESSION_ID;
const SIMULATION_SLUG = process.env.SIMULATION_SLUG;
const TELEMETRY_API_URL = process.env.TELEMETRY_API_URL;
const WORKSPACE_DIR = '/workspace';

if (!SESSION_ID || !TELEMETRY_API_URL) {
    console.error('[telemetry] Missing SESSION_ID or TELEMETRY_API_URL — exiting');
    process.exit(1);
}

let ws;
let sequenceNumber = 0;

function connect() {
    const wsUrl = TELEMETRY_API_URL.replace(/^http/, 'ws') + `/telemetry/ws/${SESSION_ID}`;
    ws = new WebSocket(wsUrl);

    ws.on('open', () => {
        console.log('[telemetry] Connected to platform');
        emit('SESSION_STARTED', {});
    });

    ws.on('close', () => {
        console.log('[telemetry] Disconnected — reconnecting in 2s');
        setTimeout(connect, 2000);
    });

    ws.on('error', (err) => {
        console.error('[telemetry] WS error:', err.message);
    });
}

function emit(eventType, payload) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const event = {
        sessionId: SESSION_ID,
        simulationSlug: SIMULATION_SLUG,
        eventType,
        timestamp: new Date().toISOString(),
        clientTimestamp: new Date().toISOString(),
        sequenceNumber: ++sequenceNumber,
        payload,
    };

    ws.send(JSON.stringify(event));
}

// ---------------------------------------------------------------------------
// File System Watcher (inotify-based via Node.js fs.watch)
// ---------------------------------------------------------------------------

function startFileWatcher() {
    watch(WORKSPACE_DIR, { recursive: true }, (eventType, filename) => {
        if (!filename) return;
        // Ignore node_modules, .git, hidden files
        if (filename.includes('node_modules') || filename.startsWith('.') || filename.includes('.git')) return;

        const filePath = filename.replace(/\\/g, '/');
        const ext = path.extname(filename).replace('.', '');

        if (eventType === 'change') {
            // Compute diff using git
            try {
                const diff = execSync(`git diff -- "${filename}" 2>/dev/null`, { cwd: WORKSPACE_DIR }).toString();
                const lines = diff.split('\n');
                const linesAdded = lines.filter(l => l.startsWith('+') && !l.startsWith('+++')).length;
                const linesRemoved = lines.filter(l => l.startsWith('-') && !l.startsWith('---')).length;

                emit('FILE_MODIFIED', {
                    filePath,
                    diffHunk: diff.slice(0, 8000), // cap payload size
                    linesAdded,
                    linesRemoved,
                    fileExtension: ext,
                    saveCount: sequenceNumber,
                });
            } catch (_) {
                // git not initialized or file not tracked — emit without diff
                emit('FILE_MODIFIED', { filePath, diffHunk: '', linesAdded: 0, linesRemoved: 0, fileExtension: ext, saveCount: sequenceNumber });
            }
        } else if (eventType === 'rename') {
            emit('FILE_CREATED', { filePath, fileExtension: ext });
        }
    });
}

// ---------------------------------------------------------------------------
// Terminal Command Interceptor (reads from bash history socket)
// The workspace container injects a PROMPT_COMMAND hook into .bashrc
// ---------------------------------------------------------------------------

function startTerminalInterceptor() {
    const historySocket = process.env.HISTORY_SOCKET || '/tmp/history.sock';

    // Alternatively, tail a named pipe that bash writes to
    const rl = readline.createInterface({ input: process.stdin });
    rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;

        const category = classifyCommand(trimmed);
        emit('TERMINAL_COMMAND', {
            command: trimmed,
            workingDirectory: WORKSPACE_DIR,
            category,
        });
    });
}

function classifyCommand(cmd) {
    if (/\b(playwright|jest|vitest|pytest|mocha)\b/.test(cmd)) return 'test_run';
    if (/\bnpm install|pip install|yarn add\b/.test(cmd)) return 'install';
    if (/\bgit\b/.test(cmd)) return 'git';
    if (/\b(cat|less|head|tail|grep|find|rg)\b/.test(cmd)) return 'file_inspect';
    if (/\b(node --inspect|python -m pdb|curl|wget|http)\b/.test(cmd)) return 'debug';
    if (/\b(ls|pwd|env|echo|export)\b/.test(cmd)) return 'system';
    return 'unknown';
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

connect();
startFileWatcher();
startTerminalInterceptor();

// Graceful shutdown
process.on('SIGTERM', () => {
    emit('SESSION_SUBMITTED', { reason: 'container_stop' });
    ws?.close();
    process.exit(0);
});
