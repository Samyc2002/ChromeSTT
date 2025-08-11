// Wrap everything in an IIFE to avoid global scope pollution
(function() {
  'use strict';

  // Check if already initialized
  if (window.speechToTextInitialized) {
    return;
  }
  window.speechToTextInitialized = true;

  let recognition = null;
  let isRecording = false;
  let finalTranscript = '';
  let recognitionTimeout = null;

  // Initialize speech recognition
  function initRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.error('Speech recognition not supported');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();

    // Configure recognition
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = 'en-US';

    // Load saved language preference
    if (chrome.storage) {
      chrome.storage.local.get(['language'], (result) => {
        if (result.language) {
          recognition.lang = result.language;
        }
      });
    }

    // Recognition event handlers
    recognition.onstart = function() {
      isRecording = true;
      finalTranscript = '';
      showVisualFeedback('Recording... (Press Ctrl+Shift+S to stop)', 'recording');

      // Update badge
      if (chrome.runtime) {
        chrome.runtime.sendMessage({action: 'updateBadge', recording: true}).catch(() => {});
      }

      // Set timeout to restart if it stops
      clearTimeout(recognitionTimeout);
    };

    recognition.onresult = function(event) {
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
          insertTextAtCursor(transcript + ' ');
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        showVisualFeedback('Speaking: ' + interimTranscript, 'recording');
      }
    };

    recognition.onerror = function(event) {
      console.error('Speech recognition error:', event.error);

      if (event.error === 'no-speech') {
        // Ignore no-speech errors in continuous mode
        return;
      }

      let errorMsg = 'Error: ';
      switch(event.error) {
        case 'audio-capture':
          errorMsg += 'No microphone found';
          break;
        case 'not-allowed':
          errorMsg += 'Microphone permission denied. Please allow microphone access and reload.';
          break;
        case 'network':
          errorMsg += 'Network error. Please check your connection.';
          break;
        default:
          errorMsg += event.error;
      }

      if (event.error !== 'aborted') {
        showVisualFeedback(errorMsg, 'error');
        isRecording = false;
        if (chrome.runtime) {
          chrome.runtime.sendMessage({action: 'updateBadge', recording: false}).catch(() => {});
        }
      }
    };

    recognition.onend = function() {
      if (isRecording) {
        // Restart if still supposed to be recording
        clearTimeout(recognitionTimeout);
        recognitionTimeout = setTimeout(() => {
          if (isRecording) {
            try {
              recognition.start();
            } catch (e) {
              console.error('Failed to restart recognition:', e);
            }
          }
        }, 100);
      } else {
        showVisualFeedback('Recording stopped', 'success');
        if (chrome.runtime) {
          chrome.runtime.sendMessage({action: 'updateBadge', recording: false}).catch(() => {});
        }
      }
    };

    return true;
  }

  // Toggle recording on/off
  function toggleRecording() {
    if (!recognition && !initRecognition()) {
      showVisualFeedback('Speech recognition not supported in this browser', 'error');
      return;
    }

    if (!isRecording) {
      try {
        isRecording = true;
        recognition.start();
      } catch (e) {
        console.error('Failed to start recognition:', e);
        isRecording = false;
        showVisualFeedback('Failed to start. Please reload the page and try again.', 'error');
      }
    } else {
      isRecording = false;
      clearTimeout(recognitionTimeout);
      try {
        recognition.stop();
      } catch (e) {
        console.error('Failed to stop recognition:', e);
      }
    }
  }

  // Insert text at cursor position
  function insertTextAtCursor(text) {
    const activeElement = document.activeElement;

    if (activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.contentEditable === 'true'
    )) {

      if (activeElement.contentEditable === 'true') {
        // For contenteditable elements
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          range.deleteContents();
          const textNode = document.createTextNode(text);
          range.insertNode(textNode);
          range.setStartAfter(textNode);
          range.setEndAfter(textNode);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } else {
        // For input and textarea elements
        const start = activeElement.selectionStart || 0;
        const end = activeElement.selectionEnd || 0;
        const value = activeElement.value || '';

        activeElement.value = value.substring(0, start) + text + value.substring(end);

        const newPosition = start + text.length;
        activeElement.selectionStart = newPosition;
        activeElement.selectionEnd = newPosition;

        // Trigger events
        activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        activeElement.dispatchEvent(new Event('change', { bubbles: true }));
      }

      // Visual feedback
      const originalOutline = activeElement.style.outline;
      activeElement.style.outline = '2px solid #4CAF50';
      setTimeout(() => {
        activeElement.style.outline = originalOutline;
      }, 200);
    }
  }

  // Visual feedback overlay
  function showVisualFeedback(message, type) {
    const existing = document.getElementById('speech-feedback-overlay');
    if (existing) {
      existing.remove();
    }

    const feedback = document.createElement('div');
    feedback.id = 'speech-feedback-overlay';
    feedback.textContent = message;

    // Use setAttribute to avoid inline styles CSP issues
    feedback.style.position = 'fixed';
    feedback.style.top = '20px';
    feedback.style.right = '20px';
    feedback.style.padding = '12px 20px';
    feedback.style.borderRadius = '8px';
    feedback.style.fontFamily = 'Arial, sans-serif';
    feedback.style.fontSize = '14px';
    feedback.style.zIndex = '2147483647';
    feedback.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    feedback.style.transition = 'opacity 0.3s';

    if (type === 'recording') {
      feedback.style.background = '#ff4444';
      feedback.style.color = 'white';
    } else if (type === 'success') {
      feedback.style.background = '#44ff44';
      feedback.style.color = 'black';
    } else {
      feedback.style.background = '#ffaa44';
      feedback.style.color = 'black';
    }

    document.body.appendChild(feedback);

    if (type !== 'recording') {
      setTimeout(() => {
        if (feedback.parentNode) {
          feedback.style.opacity = '0';
          setTimeout(() => feedback.remove(), 300);
        }
      }, 3000);
    }
  }

  // Listen for messages
  if (chrome.runtime) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'toggleRecording') {
        toggleRecording();
        sendResponse({success: true});
      }
      return true;
    });
  }

  // Initialize
  initRecognition();
})();
