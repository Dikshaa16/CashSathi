# 🔧 Voice AI Troubleshooting Guide

## ✅ Fixed: Auto-Restart After First Response

### Issue
After the first conversation, the system wasn't restarting listening mode automatically.

### Root Cause
React closure issue - the `isActive` state was stale inside the `responseComplete` event handler.

### Solution
Added `isActiveRef` to track the active state with a ref, which always has the current value.

### What to Expect Now
1. **First interaction**: Click mic → speak → get response
2. **Auto-restart**: System automatically starts listening again (300ms delay)
3. **Continuous mode**: Keep speaking without clicking again
4. **Manual stop**: Click mic to stop listening

## 🎯 Testing the Fix

### Test Steps:
1. **Click the microphone orb** (should turn active)
2. **Say something**: "Hello, how are you?"
3. **Wait for response** (you'll hear TTS)
4. **Watch console**: Should see `[VoiceAssistant] Auto-restarting listening...`
5. **Say something else**: "What's my balance?"
6. **Repeat**: Should work continuously

### Console Logs to Watch:
```
[VoiceAssistant] Response complete
[VoiceAssistant] Auto-restarting listening...
[VoiceAssistant] Resetting VAD
[VoiceAssistant] Started listening - recordingRef: true
```

## 🐛 Common Issues & Solutions

### Issue 1: Still Not Listening After Response
**Symptoms**: No audio capture after first response
**Check**: 
- Open browser console
- Look for: `[VoiceAssistant] Auto-restarting listening...`
- If missing, the orb might have been clicked off

**Solution**: Click the orb again to reactivate

### Issue 2: Microphone Stops Working
**Symptoms**: No VAD activity, no audio capture
**Check**:
- Browser console for errors
- Microphone permissions
- Other apps using microphone

**Solution**:
```javascript
// Refresh the page
// Or click orb off and on again
```

### Issue 3: Audio Worklet Disconnected
**Symptoms**: No PCM frames being processed
**Check**: Console for `[VoiceAssistant] AudioWorklet setup complete`

**Solution**: Refresh page - worklet will reinitialize

### Issue 4: State Stuck in "Processing"
**Symptoms**: Orb shows processing spinner forever
**Check**: Backend logs for errors

**Solution**:
- Check API keys in backend `.env`
- Verify Groq API is responding
- Check network connection

### Issue 5: State Stuck in "Speaking"
**Symptoms**: Orb shows speaking state but no audio
**Check**: Audio queue and playback

**Solution**: Click orb to reset, then reactivate

## 📊 Debug Mode

### Enable Detailed Logging
The system now has comprehensive logging. Watch the console for:

**Lifecycle Events:**
```
[VoiceAssistant] Toggle clicked, current isActive: false
[VoiceAssistant] startListening called
[VoiceAssistant] Requesting microphone access...
[VoiceAssistant] AudioWorklet setup complete
[VoiceAssistant] Started listening - recordingRef: true
```

**VAD Events:**
```
[VAD] End of speech detected
[VoiceAssistant] Sending audio: 55680 bytes (1.74s)
```

**Response Events:**
```
[VoiceAssistant] Transcript: "your speech"
[VoiceAssistant] Response complete
[VoiceAssistant] Auto-restarting listening...
[VoiceAssistant] Resetting VAD
```

### VAD Debug Info (Development)
In development mode, you'll see real-time metrics below the orb:
- **State**: silence/speech/post_speech
- **Energy**: Current audio energy
- **Noise**: Background noise level

## 🔍 Diagnostic Checklist

If voice assistant isn't working:

- [ ] **Microphone permission granted?** Check browser settings
- [ ] **HTTPS enabled?** Required for getUserMedia
- [ ] **Backend running?** Check `http://localhost:3001`
- [ ] **WebSocket connected?** Look for "Connected" in console
- [ ] **API keys configured?** Check backend `.env` file
- [ ] **AudioWorklet loaded?** Look for "AudioWorklet setup complete"
- [ ] **Recording active?** Look for "recordingRef: true"
- [ ] **Other audio apps closed?** May conflict with microphone

## 🎛️ Manual Reset

If system gets stuck, you can manually reset:

### Method 1: Click Toggle
1. Click microphone orb to deactivate
2. Wait 1 second
3. Click again to reactivate

### Method 2: Refresh Page
1. Press F5 or Ctrl+R
2. System will reinitialize completely

### Method 3: Clear State
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Clear voice assistant state (if stored)
4. Refresh page

## 🚀 Performance Tips

### For Best Continuous Operation:
1. **Keep browser tab active** - Background tabs may throttle
2. **Close other audio apps** - Prevents microphone conflicts
3. **Stable network** - Required for API calls
4. **Good microphone** - Better audio = better results
5. **Quiet environment** - Reduces false triggers

### Optimal Settings:
```typescript
// In VoiceAssistant.tsx
const vadConfig = {
  energyThreshold: 0.015,  // Good for most environments
  minSpeechMs: 300,        // Prevents false triggers
  minSilenceMs: 500,       // Natural pause detection
  maxSpeechMs: 30000,      // 30 second max
};
```

## 📞 Still Having Issues?

### Check Backend Logs
```bash
cd FINSATHI/backend
npm start
# Watch for errors in console
```

### Check Frontend Logs
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for errors in red
4. Check Network tab for failed requests

### Common Backend Errors:
- **"GROQ_API_KEY not found"** → Add to `.env`
- **"ELEVENLABS_API_KEY not found"** → Add to `.env`
- **"Port 3001 already in use"** → Kill existing process
- **"WebSocket connection failed"** → Check CORS settings

### Common Frontend Errors:
- **"getUserMedia not supported"** → Use HTTPS
- **"Permission denied"** → Allow microphone access
- **"AudioContext suspended"** → Click page to activate
- **"WebSocket disconnected"** → Check backend running

## ✅ Verification Steps

After fixing, verify everything works:

1. **✅ Click orb** → Should activate (green/active state)
2. **✅ Speak** → Should see VAD activity in debug info
3. **✅ Stop speaking** → Should auto-detect end of speech
4. **✅ Get response** → Should hear clear TTS audio
5. **✅ Auto-restart** → Should start listening again automatically
6. **✅ Speak again** → Should work without clicking
7. **✅ Repeat** → Should work continuously

## 🎉 Success Indicators

You'll know it's working when you see:
```
[VoiceAssistant] Connected ✅
[VoiceAssistant] Session ready ✅
[VoiceAssistant] AudioWorklet setup complete ✅
[VoiceAssistant] Started listening ✅
[VAD] End of speech detected ✅
[VoiceAssistant] Sending audio ✅
[VoiceAssistant] Transcript: "..." ✅
[VoiceAssistant] Response complete ✅
[VoiceAssistant] Auto-restarting listening... ✅
```

**All green? You're good to go! 🚀**
