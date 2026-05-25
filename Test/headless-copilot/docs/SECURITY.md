# Security Best Practices

## 1. Confidentiality & Privacy
- **No Persistent Transcript Storage**: The backend is designed to process audio streams in-memory and discard them after processing. Do not add database logging for transcripts.
- **Session Isolation**: Ensure `sessionId` is unique and unguessable (UUID v4) to prevent unauthorized access to meeting streams.

## 2. Secure Communication
- **WSS (WebSocket Secure)**: Always use `wss://` in production (Render handles SSL termination automatically).
- **HTTPS**: Use `https://` for the dashboard.

## 3. Authentication (Future Phase)
- Currently, security relies on the secrecy of the `sessionId` (Capability URL pattern).
- **Requirement**: Implement a shared secret/token auth handshake in the WebSocket connection `IDENTIFY` step to prevents random scanners from connecting.

## 4. Local Execution
- The Laptop Agent runs with user privileges. Ensure `node-record-lpcm16` and `sox` binaries are from trusted sources.
- Do not expose the Laptop Agent port (it is a client, so it is safe behind NAT).
