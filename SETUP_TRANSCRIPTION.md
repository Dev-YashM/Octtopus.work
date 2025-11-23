# Real-Time Audio Transcription Setup

This guide will help you set up real-time audio transcription using **Vosk** (100% free, offline, no API keys required).

## Quick Start

**See `SETUP_PYTHON.md` for complete setup instructions.**

The Python-based transcription server is the recommended approach for real-time transcription.

## How It Works

1. **Audio Reception**: Server receives WebM audio chunks via WebSocket
2. **Audio Conversion**: FFmpeg converts WebM to PCM (16kHz, mono) for Vosk
3. **Real-Time Transcription**: Vosk processes audio chunks and outputs text
4. **Transcript Saving**: Text is saved to a file with timestamps

## Output Files

- `audio_stream_TIMESTAMP.webm` - Original audio recording
- `transcript_TIMESTAMP.txt` - Real-time transcription with timestamps

## Troubleshooting

### "Vosk not found" Error

```bash
npm install vosk
```

### "FFmpeg not found" Error

Install FFmpeg:
- **Windows**: Download from https://ffmpeg.org/download.html or use `choco install ffmpeg`
- **Mac**: `brew install ffmpeg`
- **Linux**: `sudo apt-get install ffmpeg` or `sudo yum install ffmpeg`

### Model Not Found

Make sure the model folder is named correctly:
- `vosk-model-small-en-us-0.15` (for small model)
- `vosk-model-en-us-0.22` (for medium model)

Or set `VOSK_MODEL_PATH` environment variable.

### Low Accuracy

- Use a larger model (medium or large)
- Ensure good audio quality
- Check that the model language matches the audio language

## Performance Tips

- **Small Model**: Fast, lower accuracy, ~39MB
- **Medium Model**: Balanced, good accuracy, ~1.8GB
- **Large Model**: Best accuracy, slower, ~2.4GB

For real-time streaming, the small or medium model is recommended.

## Free Resources Used

✅ **Vosk** - Free, open-source speech recognition
✅ **FFmpeg** - Free, open-source audio processing
✅ **No API keys required**
✅ **Works completely offline**
✅ **No usage limits**

