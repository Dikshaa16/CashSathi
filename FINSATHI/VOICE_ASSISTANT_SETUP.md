# 🎤 FINSATHI Voice Assistant - Setup Guide

## Overview

The FINSATHI Voice Assistant is a real-time, multilingual AI voice interface integrated into your fintech application. It uses cutting-edge AI models for speech recognition, natural language understanding, and text-to-speech synthesis.

## Features

✅ **Real-Time Voice Interaction** - Speak naturally and get instant responses  
✅ **Multilingual Support** - Supports 30+ languages with auto-detection  
✅ **Voice Activity Detection (VAD)** - Automatic speech detection  
✅ **Continuous Conversation Mode** - Hands-free interaction  
✅ **Barge-In Support** - Interrupt AI responses anytime  
✅ **Beautiful UI** - Gradient design with waveform visualization  
✅ **Financial Context** - Optimized for budgeting, savings, and expense queries  

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND                            │
│  ┌──────────┐  ┌──────┐  ┌──────────────────────────────┐  │
│  │ Microphone│→│ VAD  │→│ AudioWorklet (Int16 PCM 16kHz)│  │
│  └──────────┘  └──────┘  └──────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │ WebSocket (Socket.IO)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    NODE.JS BACKEND                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              VoiceSocketHandler                        │  │
│  │  - Binary audio transport                              │  │
│  │  - Session management                                  │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         ▼                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              VoiceAgent (Core Pipeline)                │  │
│  │  ┌─────────┐   ┌────────┐   ┌──────────────────┐     │  │
│  │  │   STT   │→→│  LLM   │→→│      TTS           │     │  │
│  │  │(Whisper)│   │ (Groq) │   │  (ElevenLabs)    │     │  │
│  │  └─────────┘   └────────┘   └──────────────────┘     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Installation

### 1. Backend Setup

#### Install Dependencies

```bash
cd FINSATHI/backend
npm install
```

This will install:
- `socket.io` - WebSocket communication
- `groq-sdk` - LLM and Speech-to-Text
- `franc` - Language detection
- `multer` - File uploads

#### Configure Environment Variables

Edit `FINSATHI/backend/.env`:

```env
# Voice Assistant API Keys
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB
```

**Get API Keys:**

1. **Groq API Key** (Free tier available)
   - Visit: https://console.groq.com/
   - Sign up and create an API key
   - Used for: Speech-to-Text (Whisper) + LLM (Llama)

2. **ElevenLabs API Key** (Free tier: 10,000 characters/month)
   - Visit: https://elevenlabs.io/
   - Sign up and get your API key
   - Used for: Text-to-Speech

#### Start Backend Server

```bash
cd FINSATHI/backend
npm run dev
```

You should see:
```
✅ Database connection established successfully.
✅ Voice Assistant WebSocket initialized
🚀 Server running on port 3001
🎤 Voice Assistant: http://localhost:3001/api/voice/health
```

### 2. Frontend Setup

#### Install Dependencies

```bash
cd FINSATHI
npm install
```

This will install `socket.io-client` for WebSocket communication.

#### Add Voice Assistant to Your App

Edit `FINSATHI/src/app/App.tsx`:

```tsx
import React from 'react';
import { VoiceAssistant } from './components/VoiceAssistant';

function App() {
  return (
    <div className="app">
      {/* Your existing app content */}
      
      {/* Add Voice Assistant */}
      <VoiceAssistant apiUrl="http://localhost:3001" />
    </div>
  );
}

export default App;
```

#### Start Frontend

```bash
cd FINSATHI
npm run dev
```

## Usage

### Basic Usage

1. **Click the floating voice button** in the bottom-right corner
2. **Click the microphone button** to start speaking
3. **Speak your question** (e.g., "What's my current balance?")
4. **Wait for the response** - The AI will speak back to you

### Continuous Mode

1. Click the **"🔄 Auto"** button to enable continuous listening
2. The assistant will automatically listen after each response
3. No need to click the microphone button repeatedly

### Controls

- **🎤 Microphone Button** - Start/stop recording
- **🔄 Auto / ⏸️ Manual** - Toggle continuous listening mode
- **🔊 / 🔇** - Mute/unmute audio output

### Voice States

- **Gray (Idle)** - Ready to listen
- **Blue (Continuous)** - Waiting for speech (breathing animation)
- **Red (Listening)** - Recording your voice
- **Orange (Loading)** - Processing your request
- **Green (Speaking)** - AI is responding

## API Endpoints

### REST API

```
GET  /api/voice/health          - Health check
GET  /api/voice/sessions         - List active sessions
POST /api/voice/sessions         - Create new session
GET  /api/voice/sessions/:id     - Get session info
DELETE /api/voice/sessions/:id   - Close session
GET  /api/voice/voices           - List available voices
POST /api/voice/sessions/:id/voice - Process audio file
```

### WebSocket Events

**Client → Server:**
- `joinSession` - Join/create voice session
- `endOfSpeech` - Send recorded audio
- `bargeIn` - Interrupt AI response
- `leaveSession` - Close session
- `setLanguage` - Change language
- `getVoices` - Fetch available voices

**Server → Client:**
- `sessionJoined` - Session created
- `transcript` - Your speech transcribed
- `textToken` - Streaming AI response (token by token)
- `audioChunk` - Audio response chunk
- `responseComplete` - Full response done
- `processingError` - Error occurred

## Customization

### Change Voice

Edit `FINSATHI/backend/.env`:

```env
# Use a different ElevenLabs voice
ELEVENLABS_VOICE_ID=your_preferred_voice_id
```

Get voice IDs from: https://elevenlabs.io/voice-library

### Change LLM Model

Edit `FINSATHI/backend/.env`:

```env
# Use a more powerful model (slower but better quality)
GROQ_MODEL=llama-3.3-70b-versatile
```

Available models:
- `llama-3.1-8b-instant` - Ultra-fast (recommended)
- `llama-3.3-70b-versatile` - Higher quality, slower

### Customize System Prompt

Edit `FINSATHI/backend/services/voiceAssistant/GroqService.js`:

```javascript
_systemPrompt(language) {
  return (
    'You are FINSATHI, a friendly Gen Z financial assistant. ' +
    'Help users with budgeting, savings goals, expense tracking, and financial advice. ' +
    // Add your custom instructions here
    'Keep answers SHORT: 1-3 sentences maximum, under 60 words. ' +
    langInstr
  );
}
```

### Adjust VAD Sensitivity

Edit `FINSATHI/src/app/components/VoiceAssistant/VoiceAssistant.tsx`:

```typescript
const vadConfig = {
  silenceThresholdRMS: 0.008,   // Lower = more sensitive
  silenceDurationMs: 650,        // Silence duration before stopping
  minSpeechMs: 250,              // Minimum speech duration
  maxSpeechMs: 30000             // Maximum recording time
};
```

### Style Customization

Edit `FINSATHI/src/app/components/VoiceAssistant/VoiceAssistant.css`:

```css
.voice-assistant {
  /* Change gradient colors */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  /* Change position */
  bottom: 24px;
  right: 24px;
}
```

## Troubleshooting

### Microphone Not Working

1. **Check browser permissions** - Allow microphone access
2. **Use HTTPS** - Some browsers require HTTPS for microphone
3. **Check browser console** - Look for error messages

### No Audio Output

1. **Check mute button** - Ensure audio is not muted
2. **Check browser audio** - Ensure browser can play audio
3. **Check API keys** - Verify ElevenLabs API key is valid

### Connection Issues

1. **Check backend is running** - Visit http://localhost:3001/api/voice/health
2. **Check CORS settings** - Ensure frontend URL is allowed
3. **Check WebSocket connection** - Look for connection errors in console

### API Rate Limits

**Groq (Free Tier):**
- 30 requests/minute
- 14,400 requests/day

**ElevenLabs (Free Tier):**
- 10,000 characters/month
- ~20-30 minutes of audio

**Solution:** Upgrade to paid plans or implement request queuing

## Performance Tips

1. **Use continuous mode sparingly** - It consumes more API credits
2. **Keep responses short** - Shorter responses = faster + cheaper
3. **Use llama-3.1-8b-instant** - Fastest model for real-time voice
4. **Enable audio muting** - When you don't need audio output

## Security Considerations

1. **Never commit API keys** - Use environment variables
2. **Implement authentication** - Protect voice endpoints
3. **Rate limiting** - Already configured in server.js
4. **Session cleanup** - Automatic cleanup after 30 minutes

## Advanced Features

### Financial Context Integration

The voice assistant can access your financial data. To enable:

```typescript
// In VoiceAssistant.tsx, pass user context
<VoiceAssistant 
  apiUrl="http://localhost:3001"
  userId={currentUser.id}
  financialContext={{
    balance: userBalance,
    recentTransactions: transactions,
    goals: savingsGoals
  }}
/>
```

Then update the backend to use this context in responses.

### Multi-Language Support

The assistant auto-detects language. Supported languages:
- English, Spanish, French, German, Italian, Portuguese
- Hindi, Chinese, Japanese, Korean, Arabic
- And 20+ more

### Conversation History

The assistant maintains conversation history (last 8 exchanges) per session for context-aware responses.

## File Structure

```
FINSATHI/
├── backend/
│   ├── services/
│   │   └── voiceAssistant/
│   │       ├── VoiceAgent.js           # Core orchestrator
│   │       ├── GroqService.js          # LLM + STT
│   │       ├── ElevenLabsService.js    # TTS
│   │       ├── SpeechToTextService.js  # Whisper STT
│   │       ├── LanguageDetector.js     # Language detection
│   │       └── AudioProcessor.js       # Audio utilities
│   ├── websocket/
│   │   └── voiceSocketHandler.js       # WebSocket handler
│   ├── routes/
│   │   └── voice.js                    # REST API routes
│   └── server.js                       # Main server (updated)
│
└── src/
    └── app/
        └── components/
            └── VoiceAssistant/
                ├── VoiceAssistant.tsx  # Main component
                ├── VoiceAssistant.css  # Styles
                ├── VoiceIcon.tsx       # Icon component
                └── index.ts            # Exports
```

## Support

For issues or questions:
1. Check the console for error messages
2. Verify API keys are correct
3. Ensure all dependencies are installed
4. Check that backend and frontend are both running

## Credits

Built with:
- **Groq** - Ultra-fast LLM inference + Whisper STT
- **ElevenLabs** - High-quality text-to-speech
- **Socket.IO** - Real-time WebSocket communication
- **React** - Frontend framework
- **Node.js** - Backend runtime

---

**Enjoy your AI-powered voice assistant! 🎤✨**
