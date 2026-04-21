# 🚀 Start Voice Assistant - Quick Guide

## ✅ What I Just Did

Added the VoiceAssistant component to your app! It will now appear as a **purple floating button** in the bottom-right corner.

## 🔑 IMPORTANT: Add Your API Keys First!

Before the voice assistant will work, you need to add your API keys.

### Step 1: Get API Keys (5 minutes)

#### Groq API Key (FREE):
1. Go to: https://console.groq.com/
2. Sign up / Sign in
3. Click "API Keys" → "Create API Key"
4. Copy the key (starts with `gsk_...`)

#### ElevenLabs API Key (FREE):
1. Go to: https://elevenlabs.io/
2. Sign up / Sign in
3. Profile → API Keys
4. Copy your key

### Step 2: Add Keys to .env

Open `FINSATHI/backend/.env` and update these lines:

```env
GROQ_API_KEY=gsk_paste_your_groq_key_here
ELEVENLABS_API_KEY=paste_your_elevenlabs_key_here
```

**Save the file!**

## 🎯 Start Everything

### Terminal 1 - Backend:
```bash
cd FINSATHI/backend
npm run dev
```

Wait for:
```
✅ Voice Assistant WebSocket initialized
🚀 Server running on port 3001
```

### Terminal 2 - Frontend:
```bash
cd FINSATHI
npm run dev
```

## 🎤 Use the Voice Assistant

1. Open http://localhost:5173
2. Look for the **purple floating button** in the bottom-right corner
3. Click it to expand
4. Click the microphone button
5. Speak: "Hello, what can you help me with?"
6. Listen to the AI response!

## 🎨 What You'll See

The voice assistant button looks like this:
- **Purple gradient circle** with a message icon
- **Bottom-right corner** of the screen
- **Animated** with a pulsing effect
- **Expands** when clicked to show the full interface

## 🐛 Troubleshooting

### Don't see the button?
1. **Clear browser cache**: Ctrl + Shift + Delete
2. **Hard refresh**: Ctrl + Shift + R
3. **Check console**: Press F12, look for errors
4. **Make sure frontend is running**: Check terminal

### Button appears but doesn't work?
1. **Check backend is running**: http://localhost:3001/api/voice/health
2. **Verify API keys**: Check `backend/.env` file
3. **Check browser console**: Press F12 for errors

### Port 3001 already in use?
```bash
cd FINSATHI/backend
kill-port-3001.bat
```

## 📱 Mobile View

The voice assistant also works on mobile! It automatically adjusts to smaller screens.

## 🎊 Features to Try

- **🔄 Continuous Mode**: Click "Auto" for hands-free conversation
- **🔇 Mute**: Click speaker icon to mute audio
- **💬 Chat History**: See your conversation in the message list
- **🌍 Multi-language**: Speak in any language!

---

**Need more help?** Check:
- `GET_API_KEYS.md` - Detailed API key instructions
- `TROUBLESHOOTING.md` - Common issues and solutions
- `VOICE_ASSISTANT_SETUP.md` - Complete setup guide

**Enjoy your AI voice assistant!** 🎤✨
