// Background service worker for audio streaming
let isStreaming = false;
let currentTabId = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStreamId') {
    // Get media stream ID for the specified tab
    if (!chrome.tabCapture) {
      sendResponse({ 
        success: false, 
        error: 'tabCapture API is not available. Make sure the extension has the tabCapture permission.' 
      });
      return;
    }

    chrome.tabCapture.getMediaStreamId({
      targetTabId: request.tabId
    }, (streamId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ 
          success: false, 
          error: chrome.runtime.lastError.message || 'Failed to get media stream ID' 
        });
        return;
      }
      
      if (!streamId) {
        sendResponse({ 
          success: false, 
          error: 'Failed to get media stream ID - streamId is null' 
        });
        return;
      }

      sendResponse({ success: true, streamId: streamId });
    });
    return true; // Keep channel open for async response
  } else if (request.action === 'setStreamingStatus') {
    isStreaming = request.isStreaming;
    currentTabId = request.tabId || null;
    sendResponse({ success: true });
  } else if (request.action === 'getStatus') {
    sendResponse({ isStreaming: isStreaming, tabId: currentTabId });
  } else if (request.action === 'stopStream') {
    isStreaming = false;
    currentTabId = null;
    sendResponse({ success: true });
  }
});

