# STT Integration Testing Guide

## Prerequisites
1. ✅ SoX installed (see `SOX_INSTALLATION.md`)
2. ✅ OpenAI API key

## Setup

### 1. Get OpenAI API Key
1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Create a new key
3. Copy the key (starts with `sk-...`)

### 2. Configure Backend
Create or update `backend/.env`:
```
OPENAI_API_KEY=sk-your-actual-key-here
PORT=8080
```

**IMPORTANT**: Never commit your API key to version control!

---

## Test STT Integration

### 1. Restart Backend
```powershell
cd D:\Personal\Projects\Test\headless-copilot\backend
node server.js
```

### 2. Restart Laptop Agent
```powershell
cd D:\Personal\Projects\Test\headless-copilot\laptop-agent
node index.js
```

### 3. Start Capture
1. Open dashboard: http://localhost:3000
2. Click **START CAPTURE**
3. **Speak or play audio** for about 10 seconds

### 4. Expected Results

**Backend Terminal:**
```
Processing 160000 bytes of audio for transcription...
📝 Transcript: "Hello, this is a test of the speech to text system."
```

**Dashboard:**
- Should show transcript updates in real-time (if UI updated)
- Currently transcripts log to console (UI update is Step 3.5)

**Costs:**
- Whisper API: $0.006 per minute
- 10 seconds = ~$0.001 per test

---

## Troubleshooting

**Error: "openai is not defined"**
- Run: `npm install openai` in backend directory

**Error: "Invalid API key"**
- Verify `.env` file exists in `backend/` directory
- Check API key is correct (starts with `sk-`)
- Ensure no extra spaces in `.env` file

**Error: "No transcript returned"**
- Audio might be too quiet or silent
- Try speaking louder or playing music
- Check SoX is capturing audio properly

**Very slow transcription:**
- Normal for first request (cold start)
- Should be faster (~2-3 seconds) after warmup

---

## What's Next?

Once STT is working:
- **Step 3**: Trigger Logic (detect questions)
- **Step 4**: LLM Integration (generate AI responses)
