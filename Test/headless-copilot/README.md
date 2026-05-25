# Headless Real-Time Meeting Copilot - Startup Guide

This system consists of three parts that must be running simultaneously.

## Prerequisites
- Node.js installed on your laptop.
- `SoX` (Sound eXchange) installed and added to PATH (required for `node-record-lpcm16` on Windows).
    - [Download SoX](https://sourceforge.net/projects/sox/)
    - Extract and add the folder to your System PATH environment variable.

## 1. Start Support Backend (Cloud/Local)
The backend acts as the relay between your phone and laptop agent.

```powershell
cd headless-copilot/backend
npm install
node server.js
```
*Expected Output:* `Server running at http://localhost:3000`

## 2. Start Phone Dashboard (Frontend)
The dashboard controls the capture and displays suggestions.

```powershell
cd headless-copilot/phone-dashboard
npm install
npm run dev
```
*Access:* Open `http://localhost:3000` (or `http://<laptop-ip>:3000` on your phone if on same WiFi).

## 3. Start Laptop Agent (Headless)
The agent runs in the background to capture audio.

```powershell
cd headless-copilot/laptop-agent
npm install
node index.js
```
*Expected Output:* `Connected to Backend`

## Usage Flow
1. Open the Dashboard on your phone/browser.
2. Verify the Status indicator is **GREEN** (Online).
3. Press **START CAPTURE**.
4. The Laptop Agent will start streaming audio (logs `Capture stream started`).
5. Speak/Simulate meeting audio.
6. Watch the Dashboard for AI Suggestions (Mocked in MVP).
7. Press **STOP CAPTURE** when done.
