# 🎤 Voice Assistant - Quick Start (5 Minutes)

## Step 1: Install Dependencies (2 min)

```bash
# Windows
cd FINSATHI
setup-voice-assistant.bat

# Mac/Linux
cd FINSATHI
chmod +x setup-voice-assistant.sh
./setup-voice-assistant.sh
```

## Step 2: Get API Keys (2 min)

### Groq (FREE)
1. Go to: https://console.groq.com/
2. Sign up
3. Create API key
4. Copy it

### ElevenLabs (FREE)
1. Go to: https://elevenlabs.io/
2. Sign up
3. Get API key from settings
4. Copy it

## Step 3: Configure (30 sec)

Edit `FINSATHI/backend/.env`:

```env
GROQ_API_KEY=paste_your_groq_key_here
ELEVENLABS_API_KEY=paste_your_elevenlabs_key_here
```

## Step 4: Start Backend (30 sec)

```bash
cd FINSATHI/backend
npm run dev
```

Wait for: `✅ Voice Assistant WebSocket initialized`

## Step 5: Start Frontend (30 sec)

Open new terminal:

```bash
cd FINSATHI
npm run dev
```

## Step 6: Use It! (30 sec)

1. Open http://localhost:5173
2. Click purple floating button (bottom-right)
3. Click microphone button
4. Say: "What's my balance?"
5. Listen to AI response!

## 🎉 Done!

You now have a working AI voice assistant!

## Quick Tips

- **Continuous Mode:** Click "🔄 Auto" for hands-free
- **Mute:** Click speaker icon to mute audio
- **Interrupt:** Just start speaking to interrupt AI
- **Mobile:** Works on phones too!

## Need Help?

- **Full Guide:** Read `VOICE_ASSISTANT_SETUP.md`
- **Examples:** See `src/app/components/VoiceAssistant/VoiceAssistantExample.tsx`
- **Troubleshooting:** Check console for errors

## Common Issues

**Microphone not working?**
- Allow microphone permission in browser

**No audio?**
- Check mute button
- Verify ElevenLabs API key

**Connection error?**
- Make sure backend is running
- Check http://localhost:3001/api/voice/health

---

**That's it! Enjoy your voice assistant! 🎤✨**
