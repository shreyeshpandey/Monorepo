# SoX Installation Guide for Windows

## What is SoX?
SoX (Sound eXchange) is a command-line audio processing tool that enables the laptop agent to capture system audio in real-time.

---

## Installation Steps

### 1. Download SoX
- **Official Source:** [SoX for Windows (SourceForge)](https://sourceforge.net/projects/sox/files/sox/14.4.2/)
- Download: `sox-14.4.2-win32.zip`

### 2. Extract Files
Extract the ZIP file to a permanent location, for example:
```
C:\Program Files\sox-14.4.2
```

### 3. Add to System PATH

**Option A: GUI Method**
1. Open **System Properties** → **Advanced** → **Environment Variables**
2. Under **System Variables**, find `Path` and click **Edit**
3. Click **New** and add:
   ```
   C:\Program Files\sox-14.4.2
   ```
4. Click **OK** on all dialogs

**Option B: PowerShell Method**
```powershell
[Environment]::SetEnvironmentVariable(
    "Path",
    [Environment]::GetEnvironmentVariable("Path", "Machine") + ";C:\Program Files\sox-14.4.2",
    "Machine"
)
```

### 4. Verify Installation
Open a **new** PowerShell window and run:
```powershell
sox --version
```

**Expected Output:**
```
sox:      SoX v14.4.2
...
```

---

## Audio Device Configuration

### Check Available Audio Devices
```powershell
sox -V --default-device -n stat
```

This will show which audio device SoX will capture from (usually system default).

### Troubleshooting

**Issue: "sox: command not found"**
- Restart PowerShell (PATH changes require new session)
- Verify PATH was added correctly: `echo $env:PATH`

**Issue: "No audio devices found"**
- Ensure audio drivers are installed
- Check Windows Sound settings (Control Panel → Sound)
- Try running PowerShell as Administrator

---

## Next Steps
After installing SoX, the laptop agent will be updated to use real audio capture instead of mock mode.
