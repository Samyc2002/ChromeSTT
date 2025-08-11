// Keep service worker alive
let recordingTabId = null;

// Handle keyboard shortcut
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-recording') {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        recordingTabId = tabs[0].id;
        // Inject the content script if needed, then send message
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          files: ['content.js']
        }, () => {
          // After injection, send the toggle message
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'toggleRecording'
          }).catch(err => {
            console.log('Error sending message:', err);
          });
        });
      }
    });
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateBadge') {
    if (request.recording) {
      chrome.action.setBadgeText({text: 'REC'});
      chrome.action.setBadgeBackgroundColor({color: '#ff0000'});
    } else {
      chrome.action.setBadgeText({text: ''});
    }
    sendResponse({success: true});
  }
  return true;
});
