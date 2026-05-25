# Phase 2: Real Audio Testing

## 1. Install SoX

Follow the guide in [docs/SOX_INSTALLATION.md](file:///d:/Personal/Projects/Test/headless-copilot/docs/SOX_INSTALLATION.md)

**Quick Steps:**
1. Download [SoX 14.4.2 for Windows](https://sourceforge.net/projects/sox/files/sox/14.4.2/)
2. Extract to `C:\Program Files\sox-14.4.2`
3. Add to System PATH
4. Verify: `sox --version` in new PowerShell

---

## 2. Test Real Audio Capture

### Restart the Laptop Agent
```powershell
cd D:\Personal\Projects\Test\headless-copilot\laptop-agent
node index.js
```

**Expected output:**
```
Connected to Backend
```

### Start Capture from Dashboard
1. Open dashboard: http://localhost:3000
2. Click **START CAPTURE**

**Agent terminal should show:**
```
Received: START_CAPTURE
Starting Real Audio Capture...
Real audio capture started. Listening to system audio...
Captured 50 audio chunks...
Captured 100 audio chunks...
```

**Backend terminal should show:**
```
Received AUDIO_CHUNK size: <varying sizes>
```

---

## 3. Verify Audio Capture

**Play some audio** (YouTube video, music, speak into mic) and verify:
- Agent logs show increasing chunk counts
- Backend receives varied chunk sizes (not always the same)
- No SoX errors in agent terminal

---

## Next Steps After Verification

Once real audio is working:
- **Step 2:** STT Integration (OpenAI Whisper)
- **Step 3:** Trigger Logic
- **Step 4:** LLM Integration
