// Popup script for UI interaction
let isStreaming = false;
let currentTabId = null;
let mediaRecorder = null;
let audioStream = null;
let websocket = null;

document.addEventListener('DOMContentLoaded', async () => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const statusDiv = document.getElementById('status');
  const errorDiv = document.getElementById('error');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTabId = tab.id;

  // Check current status
  chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
    if (response && response.isStreaming) {
      updateUI(true);
    }
  });

  startBtn.addEventListener('click', async () => {
    try {
      errorDiv.style.display = 'none';
      startBtn.disabled = true;
      
      // Get stream ID from background
      chrome.runtime.sendMessage({ 
        action: 'getStreamId', 
        tabId: currentTabId 
      }, async (response) => {
        if (!response || !response.success) {
          showError(response?.error || 'Failed to get stream ID');
          startBtn.disabled = false;
          return;
        }

        try {
          // Use getUserMedia with the stream ID
          audioStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              mandatory: {
                chromeMediaSource: 'tab',
                chromeMediaSourceId: response.streamId
              }
            }
          });

          // Connect to backend WebSocket
          const backendUrl = 'ws://localhost:8080/audio-stream';
          websocket = new WebSocket(backendUrl);

          websocket.onopen = () => {
            console.log('Connected to backend');
            setupMediaRecorder();
            chrome.runtime.sendMessage({ 
              action: 'setStreamingStatus', 
              isStreaming: true, 
              tabId: currentTabId 
            });
            updateUI(true);
          };

          websocket.onerror = (error) => {
            console.error('WebSocket error:', error);
            showError('Failed to connect to backend server. Make sure it\'s running on port 8080.');
            stopStreaming();
          };

          websocket.onclose = () => {
            console.log('WebSocket closed');
            stopStreaming();
          };

        } catch (error) {
          console.error('Error getting user media:', error);
          showError(error.message || 'Failed to capture audio stream');
          startBtn.disabled = false;
        }
      });
    } catch (error) {
      showError(error.message);
      startBtn.disabled = false;
    }
  });

  stopBtn.addEventListener('click', () => {
    stopStreaming();
  });

  function setupMediaRecorder() {
    try {
      if (!audioStream) {
        throw new Error('No audio stream available');
      }

      // Create MediaRecorder to encode audio
      const options = {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000
      };

      // Fallback to default if codec not supported
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options.mimeType = 'audio/webm';
      }

      mediaRecorder = new MediaRecorder(audioStream, options);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0 && websocket && websocket.readyState === WebSocket.OPEN) {
          // Convert blob to array buffer and send
          event.data.arrayBuffer().then(buffer => {
            websocket.send(buffer);
          });
        }
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event.error);
        showError('MediaRecorder error: ' + (event.error?.message || 'Unknown error'));
        stopStreaming();
      };

      // Start recording with 100ms chunks for low latency
      mediaRecorder.start(100);
    } catch (error) {
      console.error('Error setting up MediaRecorder:', error);
      showError(error.message || 'Failed to setup MediaRecorder');
      stopStreaming();
    }
  }

  function stopStreaming() {
    isStreaming = false;

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder = null;
    }

    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
      audioStream = null;
    }

    if (websocket) {
      websocket.close();
      websocket = null;
    }

    chrome.runtime.sendMessage({ action: 'stopStream' });
    updateUI(false);
  }

  function updateUI(streaming) {
    isStreaming = streaming;
    if (streaming) {
      statusDiv.textContent = 'Streaming...';
      statusDiv.className = 'status streaming';
      startBtn.disabled = true;
      stopBtn.disabled = false;
    } else {
      statusDiv.textContent = 'Idle';
      statusDiv.className = 'status idle';
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }
  }

  function showError(message) {
    errorDiv.textContent = `Error: ${message}`;
    errorDiv.style.display = 'block';
    setTimeout(() => {
      errorDiv.style.display = 'none';
    }, 10000);
  }

  // Clean up when popup closes
  window.addEventListener('beforeunload', () => {
    if (isStreaming) {
      stopStreaming();
    }
  });
});

