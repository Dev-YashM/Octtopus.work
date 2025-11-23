# Tab Audio Streamer Chrome Extension

A Chrome extension that captures and streams audio from the current browser tab to a backend service running on port 8080.

## Features

- Capture audio from any browser tab
- Stream audio in real-time to backend WebSocket server
- Simple popup interface to start/stop streaming
- Low-latency audio streaming using WebM/Opus codec

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select the folder containing this extension

## Backend Requirements

The extension expects a WebSocket server running on `ws://localhost:8080/audio-stream` that can receive binary audio data.

**⚠️ Important: You only need ONE server running at a time!**

### Option 1: Python Server with Real-Time Transcription (Recommended)

For **real-time transcription**, use the Python server:

1. **Install Python dependencies:**
   ```bash
   pip install vosk websockets
   ```

2. **Install FFmpeg:**
   - Windows: Download from https://ffmpeg.org/download.html or `choco install ffmpeg`
   - Mac: `brew install ffmpeg`
   - Linux: `sudo apt-get install ffmpeg`

3. **Download Vosk model:**
   ```powershell
   # Windows
   .\install-vosk-model.ps1
   
   # Mac/Linux
   chmod +x install-vosk-model.sh && ./install-vosk-model.sh
   ```

4. **Run transcription server:**
   ```bash
   # Windows - double-click or run:
   start-transcription.bat
   
   # Or manually:
   python transcription-server.py
   
   # Mac/Linux:
   ./start-transcription.sh
   ```

See `SETUP_PYTHON.md` for detailed instructions.

### Option 2: Node.js Server (Simple - No Transcription)

If you just want to save audio **without transcription**:

```bash
npm run server
# or
node server-example.js
```

**Note:** Choose either Option 1 (Python with transcription) OR Option 2 (Node.js without transcription), not both!

## Usage

1. Navigate to any tab with audio (e.g., YouTube, music streaming service)
2. Click the extension icon in the Chrome toolbar
3. Click "Start Streaming" to begin streaming audio to the backend
4. Click "Stop Streaming" to stop the stream

## Permissions

- `tabCapture`: Required to capture audio from browser tabs
- `activeTab`: Required to access the current active tab
- `storage`: Used for extension state management

## Technical Details

- Uses Chrome's `tabCapture` API to capture audio
- Encodes audio using MediaRecorder API with WebM/Opus codec
- Streams audio chunks (100ms intervals) via WebSocket for low latency
- Automatically handles connection errors and cleanup

## Notes

- The extension requires the backend WebSocket server to be running before starting the stream
- Audio is streamed in binary format (WebM/Opus encoded)
- The extension will automatically stop streaming if the WebSocket connection is lost

