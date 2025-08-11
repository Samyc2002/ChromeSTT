# Speech to Text Browser Extension 🎤

A lightweight browser extension that converts speech to text in any text input field using the Web Speech API. Simply press a keyboard shortcut to start dictating!

## Features ✨

- **Universal Compatibility**: Works on any webpage with text input fields (input, textarea, and contenteditable elements)
- **Keyboard Shortcut**: Quick access with `Ctrl+Shift+S` (Windows/Linux) or `Cmd+Shift+S` (Mac)
- **Visual Feedback**: Real-time status indicators showing recording state and transcription progress
- **Multi-language Support**: Supports 12+ languages including English, Spanish, French, German, and more
- **Continuous Recognition**: Keeps recording until you stop it - no time limits
- **Smart Text Insertion**: Automatically inserts text at cursor position
- **Privacy-Focused**: All speech processing happens locally through the browser's Web Speech API

## Installation 🚀

### From Source (Chrome/Edge/Brave)

1. Clone or download this repository
2. Open your browser and navigate to the extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the directory containing the extension files

### Permissions Required

- **activeTab**: To inject the speech recognition script into the current tab
- **scripting**: To run the content script when needed
- **storage**: To save your language preferences
- **notifications**: For displaying status updates

## Usage 📝

1. **Start Recording**:

   - Click on any text input field on a webpage
   - Press `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac)
   - You'll see a red "Recording..." indicator in the top-right corner

2. **Speak**:

   - Start speaking clearly into your microphone
   - Your words will appear in real-time as you speak

3. **Stop Recording**:
   - Press `Ctrl+Shift+S` again to stop
   - The indicator will show "Recording stopped"

### Changing Language

1. Click the extension icon in your browser toolbar
2. Select your preferred language from the dropdown
3. The setting is automatically saved

## Supported Languages 🌍

- English (US/UK)
- Spanish
- French
- German
- Italian
- Portuguese (Brazil)
- Russian
- Chinese (Mandarin)
- Japanese
- Korean
- Hindi

## How It Works 🔧

The extension uses the Web Speech API (specifically `webkitSpeechRecognition`) to convert speech to text. Here's the flow:

1. **Background Script** (`background.js`): Handles keyboard shortcuts and manages the extension state
2. **Content Script** (`content.js`): Injected into web pages to handle speech recognition and text insertion
3. **Popup** (`popup.html/js`): Provides settings interface for language selection

### Key Technical Features

- **Continuous Recognition**: Uses `continuous = true` for uninterrupted dictation
- **Interim Results**: Shows partial transcriptions as you speak
- **Auto-restart**: Automatically restarts recognition if it stops unexpectedly
- **Error Handling**: Graceful handling of microphone permissions and network issues

## Troubleshooting 🔍

### "Microphone permission denied"

- Allow microphone access when prompted
- Check your browser's site permissions

### "Speech recognition not supported"

- Ensure you're using a compatible browser (Chrome, Edge, Brave)
- The Web Speech API is not available in Firefox or Safari

### Extension not working on certain sites

- Some websites may have security policies that prevent extensions
- Try refreshing the page after installing the extension

### No text appearing

- Make sure a text input field is focused (clicked on)
- Check that your microphone is working and not muted
- Speak clearly and at a normal pace

## Browser Compatibility 🌐

| Browser | Supported |
| ------- | --------- |
| Chrome  | ✅ Yes    |
| Edge    | ✅ Yes    |
| Brave   | ✅ Yes    |
| Firefox | ❌ No     |
| Safari  | ❌ No     |

## Privacy & Security 🔒

- All speech recognition is performed by your browser using the Web Speech API
- No audio data is stored or transmitted by the extension
- The extension only activates when you use the keyboard shortcut
- Language preference is stored locally in your browser

## Contributing 🤝

Contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Submit pull requests

## License 📄

This project is open source and available under the MIT License.

## Acknowledgments 🙏

Built with the Web Speech API and love for accessibility and productivity.
