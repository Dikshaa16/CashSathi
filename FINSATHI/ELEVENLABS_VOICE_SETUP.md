# 🎤 ElevenLabs Voice Setup Guide

## ❌ Common Error: "Payment Required"

If you see this error:
```
"Free users cannot use library voices via the API. Please upgrade your subscription to use this voice."
```

**This means:** The voice ID you're using is a **library voice** (premium voice from ElevenLabs library) which requires a paid subscription for API access.

## ✅ Solution: Use Free-Tier Compatible Voices

### Step 1: Find Available Free Voices

Run this command in your backend folder:
```bash
cd FINSATHI/backend
node listFreeVoices.js
```

This will show you all voices available with your free account.

### Step 2: Choose a Voice

**Recommended voices for a financial assistant:**

| Voice | Gender | Accent | Voice ID | Best For |
|-------|--------|--------|----------|----------|
| **Rachel** | Female | American | `21m00Tcm4TlvDq8ikWAM` | Professional, clear |
| **Adam** | Male | American | `pNInz6obpgDQGcFmaJgB` | Deep, authoritative |
| **Sarah** | Female | American | `EXAVITQu4vr4xnSDxMaL` | Friendly, warm |
| **Thomas** | Male | American | `GBv7mTt0atIp3Br8iCZE` | Professional, trustworthy |
| **Drew** | Male | American | `29vD33N1CtxCmqQRPOHJ` | Young, energetic |
| **Domi** | Female | American | `AZnzlk1XvdvUeBnXmlld` | Confident, clear |

### Step 3: Update Your .env File

Edit `FINSATHI/backend/.env`:

```env
# Change this line:
ELEVENLABS_VOICE_ID=3AMU7jXQuQa3oRvRqUmb  # ❌ Library voice (paid only)

# To one of these:
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # ✅ Rachel (Female)
# OR
ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB  # ✅ Adam (Male) - DEFAULT
# OR
ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL  # ✅ Sarah (Female)
```

### Step 4: Restart Backend

```bash
# Stop the backend (Ctrl+C)
# Then restart:
cd FINSATHI/backend
npm start
```

### Step 5: Test

1. Open your app
2. Click the microphone
3. Say something
4. You should now hear the AI response! 🎉

## 🧪 Test Your Configuration

Run the test script to verify everything works:

```bash
cd FINSATHI/backend
node testElevenLabs.js
```

This will:
- ✅ Check your API key
- ✅ Verify your voice ID exists
- ✅ Test TTS generation
- ✅ Confirm audio is being produced

## 🎨 Voice Characteristics

### Female Voices (Professional)
- **Rachel**: Clear, professional, great for business
- **Sarah**: Warm, friendly, approachable
- **Domi**: Confident, energetic, modern

### Male Voices (Professional)
- **Adam**: Deep, authoritative, trustworthy (DEFAULT)
- **Thomas**: Professional, clear, reliable
- **Drew**: Young, energetic, casual

### British Accents
- **Dave** (Male): `CYw3kZ02Hs0563khs1Fj`
- **Charlotte** (Female): `XB0fDUnXU5powFXDhCwa`
- **George** (Male): `JBFqnCBsd6RMkjVDRZzb`

### Other Accents
- **Fin** (Irish Male): `D38z5RcWu1voky8WS1ja`
- **Charlie** (Australian Male): `IKne3meq5aSn9XLyUdCD`

## 💡 Pro Tips

### 1. Voice Settings
You can adjust voice characteristics in `ElevenLabsService.js`:

```javascript
this.voiceSettings = {
  stability: 0.50,         // 0.0-1.0 (higher = more consistent)
  similarity_boost: 0.75,  // 0.0-1.0 (higher = more like original)
  style: 0.0,              // 0.0-1.0 (higher = more expressive)
  use_speaker_boost: true  // Enhances clarity
};
```

**For financial assistant:**
- Stability: 0.50-0.70 (consistent, professional)
- Similarity: 0.75-0.85 (clear, recognizable)
- Style: 0.0-0.2 (neutral, not too expressive)

### 2. Clone Your Own Voice (Free!)

ElevenLabs free tier allows you to clone voices:

1. Go to https://elevenlabs.io/
2. Click "Voice Lab" → "Instant Voice Cloning"
3. Upload 1-2 minutes of clear audio
4. Copy the generated Voice ID
5. Use it in your .env file

**Cloned voices work with free API access!** ✅

### 3. Multiple Voices

You can switch voices dynamically in your code:

```javascript
// In VoiceAgent.js
const voiceId = language === 'hi' 
  ? 'hindi-voice-id'  // Hindi voice
  : 'english-voice-id'; // English voice

await this.tts.streamTTS(text, voiceId, options);
```

## 🐛 Troubleshooting

### Issue: Still getting 402 error
**Solution**: 
1. Double-check you copied the correct voice ID
2. Make sure there are no extra spaces
3. Restart backend server
4. Clear browser cache

### Issue: No audio playing
**Check**:
- Backend logs for TTS errors
- Browser console for audio errors
- Audio is not muted
- Speakers/headphones connected

**Solution**:
```bash
# Test backend
cd FINSATHI/backend
node testElevenLabs.js

# Check browser console (F12)
# Look for audio decode errors
```

### Issue: Voice sounds robotic
**Solution**: Adjust voice settings:
```javascript
stability: 0.60,        // Increase for smoother
similarity_boost: 0.80, // Increase for more natural
```

### Issue: Voice cuts off
**Solution**: Check network connection and backend logs

## 📊 Free Tier Limits

ElevenLabs free tier includes:
- ✅ 10,000 characters/month
- ✅ 3 custom voices
- ✅ All pre-made voices (via API)
- ❌ Library voices (via API) - requires paid plan
- ❌ Professional voice cloning - requires paid plan

**10,000 characters = approximately:**
- 100-150 conversations
- 5-10 minutes of audio
- Perfect for development and testing!

## 🎯 Current Configuration

Your `.env` is now set to:
```env
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Rachel (Female, American)
```

This voice:
- ✅ Works with free tier
- ✅ Professional and clear
- ✅ Great for financial assistant
- ✅ American accent

## 🚀 Next Steps

1. **Restart backend** if not already done
2. **Test the voice** by speaking to the assistant
3. **Try different voices** to find your favorite
4. **Adjust voice settings** for optimal quality

**You should now hear clear audio responses!** 🎉

---

**Need help?** Run `node testElevenLabs.js` to diagnose issues.
