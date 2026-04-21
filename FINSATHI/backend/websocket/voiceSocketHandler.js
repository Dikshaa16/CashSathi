const { Server } = require('socket.io');
const { VoiceAgent } = require('../services/voiceAssistant/VoiceAgent');
const { AudioProcessor } = require('../services/voiceAssistant/AudioProcessor');

/**
 * WebSocket handler for real-time voice communication.
 */
class VoiceSocketHandler {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      },
      maxHttpBufferSize: 32 * 1024 * 1024,
      transports: ['websocket', 'polling']
    });

    this.agent = new VoiceAgent();
    this.audio = new AudioProcessor();

    this._setupSockets();
    this._startCleanupTimer();
  }

  _setupSockets() {
    this.io.on('connection', socket => {
      console.log(`[VoiceSocket] connected: ${socket.id}`);

      // JOIN SESSION
      socket.on('joinSession', async data => {
        try {
          const { sessionId, options = {} } = data;
          if (!sessionId) return socket.emit('error', { message: 'sessionId required' });

          let session = this.agent.getSession(sessionId);
          if (!session) {
            session = this.agent.createSession(sessionId, options);
          }

          socket.join(sessionId);
          socket.sessionId = sessionId;

          socket.emit('sessionJoined', {
            sessionId,
            vadConfig: {
              silenceThresholdRMS: 0.008,
              silenceDurationMs: 650,
              minSpeechMs: 250,
              maxSpeechMs: 30000
            },
            session: {
              id: session.id,
              language: session.language
            }
          });

          console.log(`[VoiceSocket] session joined: ${sessionId}`);
        } catch (err) {
          socket.emit('error', { message: err.message });
        }
      });

      // END OF SPEECH - main entry point
      socket.on('endOfSpeech', async data => {
        try {
          const { sessionId, audioBuffer, isPCM = false } = data;

          if (!sessionId) return socket.emit('error', { message: 'sessionId required' });
          if (!audioBuffer) return socket.emit('error', { message: 'audioBuffer required' });

          const session = this.agent.getSession(sessionId);
          if (!session) return socket.emit('error', { message: 'Session not found' });

          let buf = Buffer.isBuffer(audioBuffer)
            ? audioBuffer
            : Buffer.from(audioBuffer);

          if (isPCM) {
            // Apply preprocessing and convert to WAV
            buf = this.audio.buildWavFromPCM(buf, { preprocess: true });
          }

          // Validate audio quality
          if (!this.audio.isValidAudio(buf, 200)) {
            return socket.emit('noSpeechDetected', { 
              sessionId, 
              reason: 'Audio too short or insufficient energy' 
            });
          }

          const t0 = Date.now();
          const durationMs = Math.floor((buf.length - 44) / 32); // Approximate duration
          console.log(`[VoiceSocket] endOfSpeech session=${sessionId} size=${buf.length}B duration≈${durationMs}ms isPCM=${isPCM}`);

          socket.emit('processingStarted', { sessionId });

          await this.agent.processVoiceInput(sessionId, buf, {
            onTranscript: ({ text, language }) => {
              console.log(`[VoiceSocket] → transcript (${Date.now() - t0}ms): "${text}"`);
              socket.emit('transcript', { sessionId, text, language });
            },

            onTextToken: token => {
              socket.emit('textToken', { sessionId, token });
            },

            onSentenceStart: sentence => {
              socket.emit('sentenceStart', { sessionId, sentence });
            },

            onAudioChunk: chunk => {
              socket.emit('audioChunk', chunk);
            },

            onSentenceEnd: () => {
              socket.emit('sentenceEnd', { sessionId });
            },

            onResponseComplete: () => {
              const latency = Date.now() - t0;
              console.log(`[VoiceSocket] ✓ response complete (${latency}ms total)`);
              socket.emit('responseComplete', { sessionId, latencyMs: latency });
            },

            onError: err => {
              console.error(`[VoiceSocket] pipeline error:`, err.message);
              socket.emit('processingError', { sessionId, message: err.message });
            }
          });

        } catch (err) {
          console.error('[VoiceSocket] endOfSpeech handler error:', err);
          socket.emit('processingError', {
            sessionId: data?.sessionId,
            message: err.message
          });
        }
      });

      // BARGE-IN
      socket.on('bargeIn', data => {
        try {
          const { sessionId } = data;
          if (!sessionId) return;
          this.agent.interruptSession(sessionId);
          socket.emit('bargeInConfirmed', { sessionId });
          console.log(`[VoiceSocket] bargeIn: ${sessionId}`);
        } catch (err) {
          socket.emit('error', { message: err.message });
        }
      });

      // LEAVE SESSION
      socket.on('leaveSession', data => {
        try {
          const { sessionId } = data;
          if (sessionId) {
            this.agent.closeSession(sessionId);
            socket.leave(sessionId);
            socket.emit('sessionClosed', { sessionId });
          }
        } catch (err) {
          socket.emit('error', { message: err.message });
        }
      });

      // SET LANGUAGE
      socket.on('setLanguage', data => {
        try {
          const { sessionId, language } = data;
          if (sessionId && language) {
            this.agent.updateSessionLanguage(sessionId, language);
            socket.emit('languageSet', { sessionId, language });
          }
        } catch (err) {
          socket.emit('error', { message: err.message });
        }
      });

      // GET VOICES
      socket.on('getVoices', async () => {
        try {
          const voices = await this.agent.getAvailableVoices();
          socket.emit('voicesList', { voices });
        } catch (err) {
          socket.emit('error', { message: err.message });
        }
      });

      // GET STATUS
      socket.on('getStatus', () => {
        socket.emit('status', this.agent.getStatus());
      });

      // DISCONNECT
      socket.on('disconnect', reason => {
        console.log(`[VoiceSocket] disconnected: ${socket.id} (${reason})`);
      });

      socket.on('error', err => {
        console.error(`[VoiceSocket] socket error ${socket.id}:`, err);
      });
    });
  }

  _startCleanupTimer() {
    setInterval(() => {
      const n = this.agent.cleanupStaleSessions();
      if (n > 0) console.log(`[VoiceSocket] cleaned up ${n} stale sessions`);
    }, 5 * 60 * 1000);
  }
}

module.exports = { VoiceSocketHandler };
