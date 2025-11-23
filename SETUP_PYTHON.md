# Python-Based Real-Time Transcription Setup

This is the **recommended approach** for real-time transcription. Python has better support for Vosk.

## Quick Setup

### Step 1: Install Python

Make sure you have Python 3.7+ installed:
```bash
python --version
```

### Step 2: Install Python Dependencies

```bash
pip install vosk websockets
```

Or use the requirements file:
```bash
pip install -r requirements.txt
```

### Step 3: Install FFmpeg

**Windows:**
- Download from: https://ffmpeg.org/download.html
- Or use Chocolatey: `choco install ffmpeg`
- Add FFmpeg to your PATH

**Mac:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get install ffmpeg
```

### Step 4: Download Vosk Model

**Windows (PowerShell):**
```powershell
.\install-vosk-model.ps1
```

**Mac/Linux:**
```bash
chmod +x install-vosk-model.sh
./install-vosk-model.sh
```

**Manual Download:**
- Small model (39MB): https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip
- Extract to: `./vosk-model-small-en-us-0.15`

### Step 5: Run the Transcription Server

```bash
python transcription-server.py
```

The server will:
- ✅ Receive audio from Chrome extension
- ✅ Convert WebM to WAV in real-time
- ✅ Transcribe using Vosk
- ✅ Save transcript to `transcript_TIMESTAMP.txt`
- ✅ Display transcriptions in console

## Output Files

- `audio_stream_TIMESTAMP.webm` - Original audio
- `transcript_TIMESTAMP.txt` - Real-time transcription with timestamps

## Troubleshooting

### "ModuleNotFoundError: No module named 'vosk'"

```bash
pip install vosk
```

### "FFmpeg not found"

Install FFmpeg and make sure it's in your PATH:
- Windows: Add FFmpeg `bin` folder to system PATH
- Mac/Linux: Usually installed automatically with package manager

### "Vosk model not found"

1. Download model using the install script
2. Or set environment variable:
   ```bash
   # Windows
   set VOSK_MODEL_PATH=C:\path\to\model
   
   # Mac/Linux
   export VOSK_MODEL_PATH=/path/to/model
   ```

### Low Accuracy

- Use a larger model (medium or large from https://alphacephei.com/vosk/models)
- Ensure good audio quality
- Check model language matches audio language

## Alternative: Node.js Server (No Transcription)

If you just want to save audio without transcription:

```bash
npm install
node server-example.js
```

