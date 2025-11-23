// Example WebSocket server for receiving audio streams
// Run with: node server-example.js

const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const wss = new WebSocket.Server({ port: 8080 });

console.log('WebSocket server running on ws://localhost:8080');
console.log('Waiting for audio stream connections...\n');

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  console.log(`[${new Date().toISOString()}] Client connected from ${clientIp}`);
  
  let audioFile = null;
  let chunkCount = 0;
  let totalBytes = 0;

  // Create a unique filename for this session
  const timestamp = Date.now();
  const filename = `audio_stream_${timestamp}.webm`;
  audioFile = fs.createWriteStream(filename);
  
  console.log(`Recording audio to: ${filename}`);

  ws.on('message', (data) => {
    // data is a Buffer containing audio chunks
    chunkCount++;
    totalBytes += data.length;
    
    // Write chunk to file
    if (audioFile) {
      audioFile.write(data);
    }
    
    // Log progress every 50 chunks
    if (chunkCount % 50 === 0) {
      console.log(`Received ${chunkCount} chunks, ${(totalBytes / 1024).toFixed(2)} KB total`);
    }
  });

  ws.on('close', () => {
    console.log(`[${new Date().toISOString()}] Client disconnected`);
    console.log(`Total: ${chunkCount} chunks, ${(totalBytes / 1024).toFixed(2)} KB`);
    
    if (audioFile) {
      audioFile.end();
      console.log(`Audio saved to: ${filename}\n`);
      audioFile = null;
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    if (audioFile) {
      audioFile.end();
      audioFile = null;
    }
  });

  // Send acknowledgment
  ws.send(JSON.stringify({ 
    status: 'connected', 
    message: 'Ready to receive audio stream' 
  }));
});

// Handle server errors
wss.on('error', (error) => {
  console.error('Server error:', error);
});

