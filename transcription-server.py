#!/usr/bin/env python3
"""
Real-time audio transcription server using Vosk (free, offline)
Requires: pip install vosk websockets asyncio
"""

import asyncio
import websockets
import json
import subprocess
import os
import sys
from datetime import datetime
from vosk import Model, KaldiRecognizer, SetLogLevel
import wave

# Suppress Vosk logging
SetLogLevel(-1)

# Vosk model path - download from https://alphacephei.com/vosk/models
MODEL_PATH = os.environ.get('VOSK_MODEL_PATH', './vosk-model-small-en-us-0.15')

# Check if model exists
if not os.path.exists(MODEL_PATH):
    print(f"⚠ Warning: Vosk model not found at {MODEL_PATH}")
    print("Download from: https://alphacephei.com/vosk/models")
    print("Small model (39MB): https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip")
    print("\nContinuing without transcription (audio will still be saved)...")
    model = None
    rec = None
else:
    print(f"✓ Loading Vosk model from {MODEL_PATH}...")
    try:
        model = Model(MODEL_PATH)
        rec = None  # Will be created per connection
        print("✓ Model loaded successfully!")
    except Exception as e:
        print(f"⚠ Error loading model: {e}")
        model = None
        rec = None

print("\nWebSocket server running on ws://localhost:8080")
print("Waiting for audio stream connections...\n")

async def handle_client(websocket):
    try:
        client_address = websocket.remote_address[0] if websocket.remote_address else "unknown"
    except:
        client_address = "unknown"
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    audio_filename = f"audio_stream_{timestamp}.webm"
    transcript_filename = f"transcript_{timestamp}.txt"
    
    print(f"[{datetime.now().isoformat()}] Client connected from {client_address}")
    print(f"Recording audio to: {audio_filename}")
    print(f"Saving transcript to: {transcript_filename}\n")
    
    audio_file = open(audio_filename, 'wb')
    transcript_file = open(transcript_filename, 'w', encoding='utf-8')
    transcript_file.write(f"Transcription started at: {datetime.now().isoformat()}\n")
    transcript_file.write("=" * 50 + "\n\n")
    
    # Setup FFmpeg to convert WebM to WAV for Vosk
    ffmpeg_process = None
    wav_filename = None
    
    if model:
        wav_filename = f"temp_audio_{timestamp}.wav"
        try:
            ffmpeg_process = subprocess.Popen(
                [
                    'ffmpeg',
                    '-i', 'pipe:0',      # Read from stdin
                    '-f', 'wav',         # Output format
                    '-ar', '16000',      # Sample rate 16kHz
                    '-ac', '1',          # Mono
                    wav_filename
                ],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            print("✓ FFmpeg process started for audio conversion")
        except FileNotFoundError:
            print("⚠ FFmpeg not found. Install FFmpeg for transcription.")
            print("  Windows: https://ffmpeg.org/download.html")
            print("  Mac: brew install ffmpeg")
            print("  Linux: sudo apt-get install ffmpeg")
            ffmpeg_process = None
        except Exception as e:
            print(f"⚠ Error starting FFmpeg: {e}")
            ffmpeg_process = None
    
    chunk_count = 0
    total_bytes = 0
    
    # Initialize Vosk recognizer if model is available
    rec = None
    if model:
        rec = KaldiRecognizer(model, 16000)
        rec.SetWords(True)
        rec.SetPartialWords(True)
    
    try:
        async for message in websocket:
            if isinstance(message, bytes):
                chunk_count += 1
                total_bytes += len(message)
                
                # Save audio chunk
                audio_file.write(message)
                audio_file.flush()
                
                # Send to FFmpeg for conversion
                if ffmpeg_process and ffmpeg_process.stdin:
                    try:
                        ffmpeg_process.stdin.write(message)
                        ffmpeg_process.stdin.flush()
                    except:
                        pass
                
                # Log progress
                if chunk_count % 100 == 0:
                    print(f"Received {chunk_count} chunks, {total_bytes / 1024:.2f} KB total")
    
    except websockets.exceptions.ConnectionClosed:
        print(f"\n[{datetime.now().isoformat()}] Client disconnected")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        # Close FFmpeg
        if ffmpeg_process:
            try:
                ffmpeg_process.stdin.close()
                ffmpeg_process.wait(timeout=5)
            except:
                pass
        
        # Finalize audio file
        audio_file.close()
        print(f"Audio saved to: {audio_filename}")
        print(f"Total: {chunk_count} chunks, {total_bytes / 1024:.2f} KB")
        
        # Process transcription if we have a WAV file
        if wav_filename and os.path.exists(wav_filename) and model:
            print("\nProcessing transcription...")
            try:
                wf = wave.open(wav_filename, "rb")
                
                # Check audio format
                if wf.getnchannels() != 1 or wf.getsampwidth() != 2 or wf.getcomptype() != "NONE":
                    print("⚠ Audio format must be WAV, mono, PCM, 16-bit")
                else:
                    # Create recognizer for this transcription session
                    sample_rate = wf.getframerate()
                    rec = KaldiRecognizer(model, sample_rate)
                    rec.SetWords(True)
                    rec.SetPartialWords(True)
                    
                    # Process audio in chunks
                    while True:
                        data = wf.readframes(4000)
                        if len(data) == 0:
                            break
                        
                        if rec.AcceptWaveform(data):
                            result = json.loads(rec.Result())
                            if result.get('text'):
                                timestamp_str = datetime.now().isoformat()
                                transcript_line = f"[{timestamp_str}] {result['text']}\n"
                                transcript_file.write(transcript_line)
                                transcript_file.flush()
                                print(f"📝 {result['text']}")
                        else:
                            # Partial result
                            partial = json.loads(rec.PartialResult())
                            if partial.get('partial'):
                                print(f"\r🔄 {partial['partial']}", end='', flush=True)
                    
                    # Final result
                    final_result = json.loads(rec.FinalResult())
                    if final_result.get('text'):
                        timestamp_str = datetime.now().isoformat()
                        transcript_line = f"[{timestamp_str}] {final_result['text']}\n"
                        transcript_file.write(transcript_line)
                        print(f"\n📝 Final: {final_result['text']}")
                
                wf.close()
            except Exception as e:
                print(f"⚠ Transcription error: {e}")
            finally:
                # Clean up temp WAV file
                try:
                    os.remove(wav_filename)
                except:
                    pass
        
        # Finalize transcript file
        transcript_file.write("\n" + "=" * 50 + "\n")
        transcript_file.write(f"Transcription ended at: {datetime.now().isoformat()}\n")
        transcript_file.close()
        print(f"Transcript saved to: {transcript_filename}\n")

async def main():
    async with websockets.serve(handle_client, "localhost", 8080, ping_interval=None):
        print("Server ready. Press Ctrl+C to stop.\n")
        await asyncio.Future()  # Run forever

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\nShutting down server...")
        sys.exit(0)

