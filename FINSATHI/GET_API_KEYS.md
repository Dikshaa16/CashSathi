# 🔑 How to Get Your FREE API Keys

## 🚀 Groq API Key (Speech-to-Text + LLM)

### Step-by-Step:

1. **Visit**: https://console.groq.com/

2. **Sign Up** (if you don't have an account):
   - Click "Sign Up" button
   - Use Google, GitHub, or email
   - Verify your email

3. **Go to API Keys**:
   - Once logged in, look for "API Keys" in the left sidebar
   - Or go directly to: https://console.groq.com/keys

4. **Create New Key**:
   - Click "Create API Key" button
   - Give it a name (e.g., "FINSATHI Voice Assistant")
   - Click "Submit"

5. **Copy Your Key**:
   - Your key will look like: `gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **IMPORTANT**: Copy it immediately! You won't see it again
   - Save it somewhere safe

6. **Add to .env**:
   ```env
   GROQ_API_KEY=gsk_your_actual_key_here
   ```

### Free Tier Limits:
- ✅ 30 requests per minute
- ✅ 14,400 requests per day
- ✅ No credit card required
- ✅ Perfect for development and testing!

---

## 🎤 ElevenLabs API Key (Text-to-Speech)

### Step-by-Step:

1. **Visit**: https://elevenlabs.io/

2. **Sign Up** (if you don't have an account):
   - Click "Get Started Free" or "Sign Up"
   - Use Google, email, or other options
   - Verify your email

3. **Go to Profile Settings**:
   - Click your profile icon (top-right corner)
   - Select "Profile" from dropdown
   - Or go directly to: https://elevenlabs.io/app/settings/api-keys

4. **Find Your API Key**:
   - Look for "API Key" section
   - Your key will be displayed (or click "Show" to reveal it)
   - It looks like: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

5. **Copy Your Key**:
   - Click the copy icon next to your key
   - Save it somewhere safe

6. **Add to .env**:
   ```env
   ELEVENLABS_API_KEY=your_actual_key_here
   ```

### Free Tier Limits:
- ✅ 10,000 characters per month
- ✅ ~20-30 minutes of audio
- ✅ No credit card required
- ✅ Great for testing!

---

## 📝 Complete .env Configuration

After getting both keys, your `FINSATHI/backend/.env` should look like:

```env
# Voice Assistant API Keys
GROQ_API_KEY=gsk_abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
ELEVENLABS_API_KEY=abc123def456ghi789jkl012mno345pqr678stu901vwx234yz567
GROQ_MODEL=llama-3.1-8b-instant
ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB
```

**Replace the example keys with your actual keys!**

---

## ✅ Verify Your Keys Work

### Test Groq API:

```bash
curl https://api.groq.com/openai/v1/models \
  -H "Authorization: Bearer YOUR_GROQ_API_KEY"
```

If it works, you'll see a list of available models.

### Test ElevenLabs API:

```bash
curl https://api.elevenlabs.io/v1/voices \
  -H "xi-api-key: YOUR_ELEVENLABS_API_KEY"
```

If it works, you'll see a list of available voices.

---

## 🔒 Security Tips

1. **Never commit API keys to Git**:
   - The `.env` file is already in `.gitignore`
   - Never share your keys publicly

2. **Keep keys secure**:
   - Don't share them in screenshots
   - Don't post them in forums or chat
   - Regenerate if compromised

3. **Use environment variables**:
   - Always use `.env` files
   - Never hardcode keys in your code

---

## 💰 Upgrade Options (Optional)

### Groq Pro:
- **Cost**: Pay-as-you-go (~$0.10 per 1M tokens)
- **Benefits**: Higher rate limits
- **When**: If you exceed free tier

### ElevenLabs Starter:
- **Cost**: $5/month
- **Benefits**: 30,000 characters (~1-2 hours audio)
- **When**: If you need more audio generation

---

## 🎉 You're Ready!

Once you have both API keys:

1. ✅ Add them to `FINSATHI/backend/.env`
2. ✅ Start backend: `cd backend && npm run dev`
3. ✅ Start frontend: `npm run dev`
4. ✅ Test your voice assistant!

---

## 🆘 Need Help?

### Groq Support:
- Documentation: https://console.groq.com/docs
- Discord: https://discord.gg/groq

### ElevenLabs Support:
- Documentation: https://elevenlabs.io/docs
- Support: https://elevenlabs.io/support

---

**Happy coding! 🎤✨**
