🎧 Tab Audio Streamer – Real-Time Browser Audio Streaming
🚀 Overview

Tab Audio Streamer is a Chrome extension that captures audio directly from your active browser tab and streams it to a backend server for processing.

It enables:

🎙 Real-time tab audio capture
📝 Automatic transcription
📄 AI-generated summaries
🔗 WebSocket-based backend integration

It works with any platform that runs inside your browser — including:

YouTube

Online courses

Webinars

Google Meet

Any streaming platform

💡 The Real Idea Behind This

This project was born from a very simple real-life situation.

One day, I was lying on my bed listening to a YouTube lecture and didn’t want to get up and manually make notes.

So I asked myself:

“What if my browser could automatically generate notes for me while I just listen?”

That small moment of laziness turned into a productivity tool.

Instead of manually writing notes:

The extension captures audio

Streams it to a backend

Generates transcript

Creates summary

All without interrupting your learning.

And since it captures browser tab audio —
it can work with almost any online platform.

🔐 Privacy & Control

This system does not send data to external cloud services by default.

✅ Audio is streamed only to your configured backend
✅ Can run fully on localhost
✅ No hidden tracking
✅ Fully developer-controlled pipeline

⚠️ Privacy depends on the backend server you choose to run.
If running locally, all processing stays on your machine.

🧠 Tech Stack

Chrome Extension (Manifest V3)
Chrome tabCapture API
MediaRecorder API (WebM/Opus)
WebSocket Streaming
Python (Vosk + FFmpeg) – Optional
Node.js – Optional

⚙️ How It Works

1️⃣ Install and run backend server
2️⃣ Load the extension in Chrome
3️⃣ Open any tab playing audio
4️⃣ Click “Start Streaming”
5️⃣ Backend processes audio
6️⃣ Transcript & summary are generated

⚠️ Current Limitation

Since transcription and summarization are processed after streaming:

⏳ It may take a few minutes to generate the final transcript and summary depending on:

Length of audio

System performance

Model size

However:

✅ The output quality is accurate
✅ It performs the task reliably
✅ Works consistently across platforms

Future improvements may include:

Faster processing pipeline

Incremental live summarization

Model optimization

🤝 Contributing

This project is open source and open for improvements.

You can:

Improve streaming efficiency

Reduce processing latency

Optimize transcription models

Improve UI/UX

Add multi-language support

Pull requests are welcome 🚀

📬 Contact

👨‍💻 Yash Maske

LinkedIn: https://www.linkedin.com/in/yash-maske

Email: grindwithyash@gmail.com

⭐ Why Open Source?

Sometimes the best ideas come from small everyday problems.

Instead of keeping it private, this project is made:

Free
Open
Customizable
Community-driven

Because productivity tools should empower everyone.
