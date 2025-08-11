// Popup script - handles settings
document.addEventListener('DOMContentLoaded', function() {
  // Load saved language
  chrome.storage.local.get(['language'], function(result) {
    if (result.language) {
      document.getElementById('language').value = result.language;
    }
  });

  // Save language preference
  document.getElementById('language').addEventListener('change', function(e) {
    chrome.storage.local.set({language: e.target.value}, function() {
      // Show saved status
      const status = document.getElementById('status');
      status.style.display = 'block';
      setTimeout(function() {
        status.style.display = 'none';
      }, 2000);
    });
  });

  // Show Mac shortcut if on Mac
  if (navigator.platform.indexOf('Mac') > -1) {
    document.getElementById('shortcut-display').textContent = 'Cmd+Shift+S';
  }
});
