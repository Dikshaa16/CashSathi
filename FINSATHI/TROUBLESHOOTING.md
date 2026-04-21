# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### 1. Port 3001 Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution A - Use the Kill Script (Easiest):**

Windows Command Prompt:
```bash
cd FINSATHI\backend
kill-port-3001.bat
```

Windows PowerShell:
```bash
cd FINSATHI\backend
.\kill-port-3001.ps1
```

**Solution B - Manual Method:**

1. Find the process using port 3001:
   ```bash
   netstat -ano | findstr :3001
   ```

2. Note the PID (last column)

3. Kill the process:
   ```bash
   taskkill /F /PID <PID_NUMBER>
   ```

**Solution C - Use a Different Port:**

Edit `FINSATHI/backend/.env`:
```env
PORT=3002
```

Then update frontend to use the new port.

---

### 2. Missing API Keys

**Error:**
```
Missing required environment variables: GROQ_API_KEY, ELEVENLABS_API_KEY
```

**Solution:**

1. Get your API keys:
   - Groq: https://console.groq.com/
   - ElevenLabs: https://elevenlabs.io/

2. Add them to `FINSATHI/backend/.env`:
   ```env
   GROQ_API_KEY=gsk_your_actual_key_here
   ELEVENLABS_API_KEY=your_actual_key_here
   ```

3. Restart the backend server

**See:** `GET_API_KEYS.md` for detailed instructions

---

### 3. Microphone Not Working

**Error:**
```
Microphone access denied
```

**Solutions:**

1. **Allow Browser Permissions:**
   - Click the lock icon in the address bar
   - Allow microphone access
   - Refresh the page

2. **Check Browser Settings:**
   - Chrome: Settings → Privacy → Site Settings → Microphone
   - Firefox: Settings → Privacy → Permissions → Microphone
   - Edge: Settings → Cookies and site permissions → Microphone

3. **Use HTTPS (if needed):**
   - Some browsers require HTTPS for microphone access
   - For development, most browsers allow HTTP on localhost

4. **Check System Permissions:**
   - Windows: Settings → Privacy → Microphone
   - Ensure your browser has microphone access

---

### 4. No Audio Output

**Problem:** Voice assistant doesn't speak

**Solutions:**

1. **Check Mute Button:**
   - Look for the speaker icon in the voice assistant
   - Make sure it's not muted (should show 🔊 not 🔇)

2. **Verify ElevenLabs API Key:**
   - Check that your key is correct in `.env`
   - Test the key: https://elevenlabs.io/app/settings/api-keys

3. **Check Browser Audio:**
   - Make sure browser audio is not muted
   - Check system volume settings

4. **Check Console for Errors:**
   - Press F12 to open developer tools
   - Look for errors in the Console tab

---

### 5. WebSocket Connection Failed

**Error:**
```
WebSocket connection failed
```

**Solutions:**

1. **Make sure backend is running:**
   ```bash
   cd FINSATHI\backend
   npm run dev
   ```

2. **Check backend URL:**
   - In `VoiceAssistant.tsx`, verify `apiUrl` is correct
   - Default: `http://localhost:3001`

3. **Check CORS settings:**
   - Backend `.env` should include your frontend URL:
   ```env
   CORS_ORIGINS=http://localhost:5173,http://localhost:3000
   ```

4. **Check firewall:**
   - Ensure Windows Firewall isn't blocking port 3001

---

### 6. Dependencies Not Installing

**Error:**
```
npm ERR! code ENOENT
```

**Solutions:**

1. **Clear npm cache:**
   ```bash
   npm cache clean --force
   ```

2. **Delete node_modules and reinstall:**
   ```bash
   # Backend
   cd FINSATHI\backend
   rmdir /s /q node_modules
   del package-lock.json
   npm install

   # Frontend
   cd ..
   rmdir /s /q node_modules
   del package-lock.json
   npm install
   ```

3. **Update npm:**
   ```bash
   npm install -g npm@latest
   ```

---

### 7. API Rate Limit Exceeded

**Error:**
```
Rate limit exceeded
```

**Solutions:**

1. **Wait a few minutes:**
   - Groq: 30 requests/minute limit
   - ElevenLabs: Character limit per month

2. **Check your usage:**
   - Groq: https://console.groq.com/
   - ElevenLabs: https://elevenlabs.io/app/usage

3. **Upgrade to paid plan (if needed):**
   - Groq Pro: Pay-as-you-go
   - ElevenLabs Starter: $5/month

---

### 8. Voice Assistant Not Appearing

**Problem:** Can't see the purple floating button

**Solutions:**

1. **Check if component is imported:**
   ```tsx
   import { VoiceAssistant } from './components/VoiceAssistant';
   ```

2. **Check if component is rendered:**
   ```tsx
   <VoiceAssistant apiUrl="http://localhost:3001" />
   ```

3. **Check browser console:**
   - Press F12
   - Look for errors in Console tab

4. **Clear browser cache:**
   - Ctrl + Shift + Delete
   - Clear cached images and files

---

### 9. Slow Response Time

**Problem:** Voice assistant takes too long to respond

**Solutions:**

1. **Check internet connection:**
   - API calls require good internet

2. **Use faster model (already configured):**
   ```env
   GROQ_MODEL=llama-3.1-8b-instant
   ```

3. **Reduce response length:**
   - Edit system prompt in `GroqService.js`
   - Make it even shorter

4. **Check API status:**
   - Groq: https://status.groq.com/
   - ElevenLabs: https://status.elevenlabs.io/

---

### 10. Module Not Found Errors

**Error:**
```
Error: Cannot find module 'socket.io'
```

**Solution:**

1. **Install dependencies:**
   ```bash
   # Backend
   cd FINSATHI\backend
   npm install

   # Frontend
   cd ..
   npm install
   ```

2. **Check package.json:**
   - Verify dependencies are listed
   - Backend should have: socket.io, groq-sdk, franc, multer
   - Frontend should have: socket.io-client

---

## Quick Diagnostic Commands

### Check if backend is running:
```bash
curl http://localhost:3001/health
```

### Check if voice assistant endpoint works:
```bash
curl http://localhost:3001/api/voice/health
```

### Check Node.js version:
```bash
node --version
```
(Should be v16 or higher)

### Check npm version:
```bash
npm --version
```

### View backend logs:
```bash
cd FINSATHI\backend
npm run dev
```
(Look for errors in the output)

---

## Still Having Issues?

### 1. Check the Logs

**Backend logs:**
- Look at the terminal where you ran `npm run dev`
- Check for error messages

**Frontend logs:**
- Press F12 in browser
- Check Console tab for errors

### 2. Verify Configuration

**Backend `.env` checklist:**
- ✅ GROQ_API_KEY is set
- ✅ ELEVENLABS_API_KEY is set
- ✅ PORT is 3001 (or your chosen port)
- ✅ CORS_ORIGINS includes your frontend URL

**Frontend checklist:**
- ✅ VoiceAssistant component is imported
- ✅ VoiceAssistant component is rendered
- ✅ apiUrl matches backend URL

### 3. Test Individual Components

**Test Groq API:**
```bash
curl https://api.groq.com/openai/v1/models \
  -H "Authorization: Bearer YOUR_GROQ_API_KEY"
```

**Test ElevenLabs API:**
```bash
curl https://api.elevenlabs.io/v1/voices \
  -H "xi-api-key: YOUR_ELEVENLABS_API_KEY"
```

### 4. Clean Restart

1. Stop all running processes
2. Clear caches:
   ```bash
   npm cache clean --force
   ```
3. Reinstall dependencies:
   ```bash
   cd FINSATHI\backend
   npm install
   cd ..
   npm install
   ```
4. Restart backend and frontend

---

## Getting Help

If you're still stuck:

1. **Check the documentation:**
   - `VOICE_ASSISTANT_SETUP.md`
   - `VOICE_ASSISTANT_QUICK_START.md`
   - `GET_API_KEYS.md`

2. **Review the code:**
   - Backend: `FINSATHI/backend/services/voiceAssistant/`
   - Frontend: `FINSATHI/src/app/components/VoiceAssistant/`

3. **Check API documentation:**
   - Groq: https://console.groq.com/docs
   - ElevenLabs: https://elevenlabs.io/docs

---

## Prevention Tips

1. **Always check port availability** before starting backend
2. **Keep API keys secure** and never commit them
3. **Monitor API usage** to avoid rate limits
4. **Test in incognito mode** to rule out browser cache issues
5. **Keep dependencies updated** with `npm update`

---

**Most issues can be solved by:**
1. ✅ Restarting the backend
2. ✅ Clearing browser cache
3. ✅ Checking API keys
4. ✅ Verifying port 3001 is free

Good luck! 🚀
