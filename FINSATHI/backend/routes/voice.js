const express = require('express');
const multer = require('multer');
const { VoiceAgent } = require('../services/voiceAssistant/VoiceAgent');

const router = express.Router();
const voiceAgent = new VoiceAgent();

// Multer for audio uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = [
      'audio/wav', 'audio/mpeg', 'audio/mp3',
      'audio/mp4', 'audio/webm', 'audio/ogg'
    ].includes(file.mimetype);
    cb(ok ? null : new Error('Invalid audio format'), ok);
  }
});

// Health check
router.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    agent: voiceAgent.getStatus()
  });
});

// Get active sessions
router.get('/sessions', (_req, res) => {
  res.json({ success: true, sessions: voiceAgent.getActiveSessions() });
});

// Create session
router.post('/sessions', (req, res) => {
  try {
    const { sessionId, options = {} } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId required' });
    const session = voiceAgent.createSession(sessionId, options);
    res.json({ success: true, session: { id: session.id, language: session.language } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get session info
router.get('/sessions/:sessionId', (req, res) => {
  const s = voiceAgent.getSession(req.params.sessionId);
  if (!s) return res.status(404).json({ error: 'Session not found' });
  res.json({
    success: true,
    session: {
      id: s.id,
      language: s.language,
      isActive: s.isActive,
      lastActivity: s.lastActivity
    }
  });
});

// Delete session
router.delete('/sessions/:sessionId', (req, res) => {
  voiceAgent.closeSession(req.params.sessionId);
  res.json({ success: true });
});

// Get available voices
router.get('/voices', async (_req, res) => {
  try {
    const voices = await voiceAgent.getAvailableVoices();
    res.json({ success: true, voices });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Process voice input (REST alternative to WebSocket)
router.post('/sessions/:sessionId/voice', upload.single('audio'), async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!req.file) return res.status(400).json({ error: 'Audio file required' });

    let audioBuffer = req.file.buffer;

    if (!voiceAgent.getSession(sessionId)) {
      voiceAgent.createSession(sessionId, {});
    }

    let transcriptText = '';
    let fullResponse = '';
    const audioChunks = [];

    await voiceAgent.processVoiceInput(sessionId, audioBuffer, {
      onTranscript: d => { transcriptText = d.text; },
      onTextToken: t => { fullResponse += t; },
      onAudioChunk: c => { audioChunks.push(c); },
      onResponseComplete: () => {},
      onError: err => { throw err; }
    });

    const audioBase64 = audioChunks.length
      ? Buffer.concat(audioChunks).toString('base64')
      : null;

    res.json({
      success: true,
      transcript: transcriptText,
      response: fullResponse,
      audioBase64,
    });

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
