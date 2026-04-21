const { EventEmitter } = require('events');
const { GroqService } = require('./GroqService');
const { ElevenLabsService } = require('./ElevenLabsService');
const { SpeechToTextService } = require('./SpeechToTextService');
const { LanguageDetector } = require('./LanguageDetector');
const { AudioProcessor } = require('./AudioProcessor');

/**
 * Async FIFO queue for parallel LLM + TTS pipeline.
 */
class AsyncQueue {
  constructor() {
    this._items = [];
    this._waiters = [];
  }

  push(item) {
    if (this._waiters.length > 0) {
      this._waiters.shift()(item);
    } else {
      this._items.push(item);
    }
  }

  pop() {
    if (this._items.length > 0) {
      return Promise.resolve(this._items.shift());
    }
    return new Promise(resolve => this._waiters.push(resolve));
  }

  drain() {
    while (this._waiters.length > 0) {
      this._waiters.shift()(null);
    }
    this._items = [];
  }
}

/**
 * Core Voice Agent - orchestrates STT → LLM → TTS pipeline.
 */
class VoiceAgent extends EventEmitter {
  constructor() {
    super();
    this.groq = new GroqService();
    this.tts = new ElevenLabsService();
    this.stt = new SpeechToTextService();
    this.langDet = new LanguageDetector();
    this.audio = new AudioProcessor();
    this.sessions = new Map();

    this.on('error', err => console.error('[VoiceAgent]', err));
  }

  /**
   * Process voice audio through the full pipeline.
   */
  async processVoiceInput(sessionId, audioBuffer, callbacks = {}) {
    const {
      onTranscript, onTextToken, onSentenceStart,
      onAudioChunk, onSentenceEnd, onResponseComplete, onError
    } = callbacks;

    const session = this.sessions.get(sessionId);
    if (!session?.isActive) {
      onError?.(new Error('Session not found or inactive'));
      return;
    }

    this.interruptSession(sessionId);

    const ctrl = new AbortController();
    const signal = ctrl.signal;
    session.abort = ctrl;
    session.isProcessing = true;
    session.lastActivity = Date.now();

    try {
      // STEP 1: Speech-to-Text
      const t0 = Date.now();
      const transcript = await this.stt.transcribeAudio(
        audioBuffer,
        session.language === 'auto' ? 'auto' : session.language
      );

      if (signal.aborted) return;

      const text = transcript.text.trim();
      if (!text) {
        session.isProcessing = false;
        return;
      }

      const language = (session.language !== 'auto')
        ? session.language
        : (transcript.language || this.langDet.detectLanguage(text) || 'en');

      console.log(`[VoiceAgent] STT (${Date.now() - t0}ms): "${text}" [${language}]`);
      onTranscript?.({ text, language });

      // STEP 2 + 3: LLM streaming → TTS streaming (parallel)
      const sentenceQueue = new AsyncQueue();
      let llmDone = false;

      // LLM producer
      const llmTask = this.groq.streamWithSentences(text, sessionId, language, {
        signal,
        onToken: token => onTextToken?.(token),
        onSentence: sentence => sentenceQueue.push(sentence)
      }).then(fullText => {
        llmDone = true;
        sentenceQueue.push(null);
        console.log(`[VoiceAgent] LLM done: "${fullText.slice(0, 60)}…"`);
      }).catch(err => {
        llmDone = true;
        sentenceQueue.push(null);
        if (!signal.aborted) throw err;
      });

      // TTS consumer
      const ttsTask = (async () => {
        while (true) {
          const sentence = await sentenceQueue.pop();
          if (sentence === null) break;
          if (signal.aborted) break;

          onSentenceStart?.(sentence);
          const t1 = Date.now();

          try {
            await this.tts.streamTTS(sentence, session.voiceId, {
              signal,
              onChunk: chunk => onAudioChunk?.(chunk)
            });
          } catch (ttsErr) {
            if (!signal.aborted) {
              console.error('[VoiceAgent] TTS error:', ttsErr.message);
            }
          }

          onSentenceEnd?.();
          console.log(`[VoiceAgent] TTS sentence (${Date.now() - t1}ms)`);
        }
      })();

      await Promise.all([llmTask, ttsTask]);

      if (!signal.aborted) {
        onResponseComplete?.();
      }

    } catch (err) {
      if (!signal.aborted) {
        console.error('[VoiceAgent] Pipeline error:', err);
        onError?.(err);
      }
    } finally {
      session.isProcessing = false;
      if (session.abort === ctrl) session.abort = null;
    }
  }

  createSession(sessionId, options = {}) {
    if (this.sessions.has(sessionId)) return this.sessions.get(sessionId);

    const session = {
      id: sessionId,
      language: options.language || 'auto',
      voiceId: options.voiceId || null,
      isActive: true,
      isProcessing: false,
      abort: null,
      createdAt: Date.now(),
      lastActivity: Date.now()
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  interruptSession(sessionId) {
    const s = this.sessions.get(sessionId);
    if (!s) return;
    if (s.abort) {
      s.abort.abort();
      s.abort = null;
      s.isProcessing = false;
    }
  }

  closeSession(sessionId) {
    const s = this.sessions.get(sessionId);
    if (!s) return;
    s.abort?.abort();
    s.isActive = false;
    this.groq.clearHistory(sessionId);
    this.sessions.delete(sessionId);
  }

  updateSessionLanguage(sessionId, language) {
    const s = this.sessions.get(sessionId);
    if (s) s.language = language;
  }

  async getAvailableVoices() {
    return await this.tts.getVoices();
  }

  getActiveSessions() {
    return Array.from(this.sessions.values()).map(s => ({
      id: s.id,
      language: s.language,
      isActive: s.isActive,
      isProcessing: s.isProcessing,
      lastActivity: s.lastActivity
    }));
  }

  getStatus() {
    return {
      activeSessions: this.sessions.size,
      sessions: this.getActiveSessions()
    };
  }

  cleanupStaleSessions(maxAgeMs = 30 * 60 * 1000) {
    const now = Date.now();
    let count = 0;
    for (const [id, s] of this.sessions) {
      if (now - s.lastActivity > maxAgeMs) {
        this.closeSession(id);
        count++;
      }
    }
    return count;
  }
}

module.exports = { VoiceAgent };
