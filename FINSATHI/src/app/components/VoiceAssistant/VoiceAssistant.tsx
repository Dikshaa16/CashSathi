import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { AnimatedOrb, OrbState } from './AnimatedOrb';
import { motion, AnimatePresence } from 'motion/react';
import './VoiceAssistant.css';

interface VoiceAssistantProps {
  apiUrl?: string;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface VADState {
  state: 'silence' | 'speech' | 'post_speech';
  speechFrames: number;
  silenceFrames: number;
  energy: number;
  noiseFloor: number;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  apiUrl = 'http://localhost:3001'
}) => {
  const [state, setState] = useState<VoiceState>('idle');
  const [isActive, setIsActive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const [isResponseComplete, setIsResponseComplete] = useState(false);
  const [vadState, setVadState] = useState<VADState>({
    state: 'silence',
    speechFrames: 0,
    silenceFrames: 0,
    energy: 0,
    noiseFloor: 0
  });

  const socketRef = useRef<Socket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const rawStreamRef = useRef<MediaStream | null>(null);
  const audioQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);
  const pcmChunksRef = useRef<Int16Array[]>([]);
  const recordingRef = useRef(false);
  const sessionIdRef = useRef(`session-${Date.now()}`);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isActiveRef = useRef(false); // Track active state with ref

  // Professional VAD configuration
  const vadConfig = {
    frameSizeMs: 30,
    energyThreshold: 0.015,
    silenceThreshold: 0.008,
    minSpeechMs: 300,
    minSilenceMs: 500,
    maxSpeechMs: 30000,
    preSpeechPadMs: 200,
    postSpeechPadMs: 300,
    noiseFloorAlpha: 0.95,
    energyHistorySize: 3
  };

  // VAD state tracking
  const vadStateRef = useRef({
    state: 'silence' as 'silence' | 'speech' | 'post_speech',
    speechFrameCount: 0,
    silenceFrameCount: 0,
    noiseFloor: 0.001,
    energyHistory: [] as number[],
    frameBuffer: [] as Int16Array[],
    maxBufferFrames: Math.ceil(vadConfig.preSpeechPadMs / vadConfig.frameSizeMs) + 5
  });

  // Sync isActive state with ref
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  // Initialize Socket.IO with reconnection logic
  useEffect(() => {
    const connectSocket = () => {
      const socket = io(apiUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 10,
        timeout: 20000
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('[VoiceAssistant] Connected');
        reconnectAttemptsRef.current = 0;
        
        socket.emit('joinSession', {
          sessionId: sessionIdRef.current,
          options: { language: 'auto' }
        });
      });

      socket.on('sessionJoined', (data) => {
        console.log('[VoiceAssistant] Session ready', data);
      });

      socket.on('transcript', (data) => {
        console.log('[VoiceAssistant] Transcript:', data.text);
        // Could show user's speech here if needed
      });

      socket.on('processingStarted', () => {
        setState('processing');
        setDisplayText('');
        setIsResponseComplete(false);
        // Enable recording for barge-in detection during processing too
        recordingRef.current = true;
        console.log('[VoiceAssistant] Processing - barge-in detection active');
      });

      socket.on('sentenceStart', (data) => {
        setState('speaking');
        setIsResponseComplete(false);
        // Enable recording for barge-in detection
        recordingRef.current = true;
        console.log('[VoiceAssistant] AI speaking - barge-in detection active');
        
        // Start displaying text if available
        if (data && data.text) {
          setDisplayText(data.text);
        }
      });

      socket.on('audioChunk', async (chunk) => {
        await playAudioChunk(chunk);
      });

      socket.on('sentenceEnd', (data) => {
        // Sentence finished, update text if provided
        if (data && data.text) {
          setDisplayText(prev => prev + ' ' + data.text);
        }
      });

      socket.on('bargeInConfirmed', (data) => {
        console.log('[VoiceAssistant] Barge-in confirmed by server');
        setIsResponseComplete(true);
      });

      socket.on('responseComplete', () => {
        console.log('[VoiceAssistant] Response complete');
        setIsResponseComplete(true);
        
        // Use ref to check current active state
        setTimeout(() => {
          if (isActiveRef.current) {
            console.log('[VoiceAssistant] Auto-restarting listening...');
            resetVAD();
            recordingRef.current = true; // Enable recording for next interaction
            setState('listening');
            setDisplayText('');
          } else {
            console.log('[VoiceAssistant] Not active, staying idle');
            setState('idle');
            setDisplayText('');
          }
        }, 300);
      });

      socket.on('processingError', (data) => {
        console.error('[VoiceAssistant] Error:', data.message);
        setState('idle');
        if (isActiveRef.current) {
          // Retry listening on error
          setTimeout(() => startListening(), 1000);
        }
      });

      socket.on('disconnect', (reason) => {
        console.log('[VoiceAssistant] Disconnected:', reason);
        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          socket.connect();
        }
      });

      socket.on('connect_error', (error) => {
        console.error('[VoiceAssistant] Connection error:', error);
        reconnectAttemptsRef.current++;
        
        if (reconnectAttemptsRef.current > 5) {
          console.error('[VoiceAssistant] Max reconnection attempts reached');
          setIsActive(false);
          setState('idle');
        }
      });
    };

    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      cleanup();
    };
  }, [apiUrl]);

  const startListening = useCallback(async () => {
    try {
      console.log('[VoiceAssistant] startListening called');
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 16000,
          latencyHint: 'interactive'
        });
      }

      // Resume context if suspended (browser autoplay policy)
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      if (!rawStreamRef.current) {
        console.log('[VoiceAssistant] Requesting microphone access...');
        rawStreamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: {
            sampleRate: { ideal: 16000, min: 8000, max: 48000 },
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            // Advanced constraints for better quality
            latency: { ideal: 0.01 },
            volume: { ideal: 1.0 }
          }
        });

        await setupAudioWorklet();
      }

      recordingRef.current = true;
      resetVAD();
      setState('listening');
      console.log('[VoiceAssistant] Started listening - recordingRef:', recordingRef.current);
    } catch (err) {
      console.error('[VoiceAssistant] Microphone error:', err);
      setIsActive(false);
      setState('idle');
      alert('Microphone access denied. Please allow microphone access and try again.');
    }
  }, []);

  const stopListening = useCallback(() => {
    recordingRef.current = false;
    resetVAD();
    console.log('[VoiceAssistant] Stopped listening');
  }, []);

  const setupAudioWorklet = async () => {
    if (!audioContextRef.current || !rawStreamRef.current) return;

    // Optimized AudioWorklet processor with proper float32 to int16 conversion
    const workletCode = `
      class VoiceProcessor extends AudioWorkletProcessor {
        constructor() {
          super();
          this.bufferSize = 480; // 30ms at 16kHz
          this.buffer = new Float32Array(this.bufferSize);
          this.bufferIndex = 0;
        }

        process(inputs) {
          const input = inputs[0];
          if (!input || !input[0]) return true;
          
          const samples = input[0];
          
          for (let i = 0; i < samples.length; i++) {
            this.buffer[this.bufferIndex++] = samples[i];
            
            if (this.bufferIndex >= this.bufferSize) {
              // Convert float32 to int16 with proper clamping
              const int16Buffer = new Int16Array(this.bufferSize);
              for (let j = 0; j < this.bufferSize; j++) {
                const sample = Math.max(-1, Math.min(1, this.buffer[j]));
                int16Buffer[j] = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
              }
              
              this.port.postMessage(int16Buffer.buffer, [int16Buffer.buffer]);
              this.bufferIndex = 0;
            }
          }
          
          return true;
        }
      }
      registerProcessor('voice-processor', VoiceProcessor);
    `;

    const blob = new Blob([workletCode], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);

    try {
      await audioContextRef.current.audioWorklet.addModule(url);

      const source = audioContextRef.current.createMediaStreamSource(rawStreamRef.current);
      workletNodeRef.current = new AudioWorkletNode(audioContextRef.current, 'voice-processor');
      source.connect(workletNodeRef.current);

      workletNodeRef.current.port.onmessage = (e) => {
        handlePCMFrame(e.data);
      };

      console.log('[VoiceAssistant] AudioWorklet setup complete');
    } catch (err) {
      console.error('[VoiceAssistant] AudioWorklet setup error:', err);
      throw err;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  // Professional VAD implementation with barge-in detection
  const handlePCMFrame = useCallback((buffer: ArrayBuffer) => {
    if (!recordingRef.current) return;

    const samples = new Int16Array(buffer);
    const energy = computeEnergy(samples);
    
    const vad = vadStateRef.current;
    
    // BARGE-IN DETECTION: If user speaks while AI is speaking
    if (state === 'speaking' || state === 'processing') {
      // Check if user is trying to interrupt
      if (energy > vadConfig.energyThreshold * 2.0) { // Higher threshold for barge-in
        console.log('[VAD] BARGE-IN detected! Interrupting AI...');
        handleBargeIn();
        return;
      }
      return; // Don't process VAD while AI is active
    }
    
    // Update noise floor during silence
    if (vad.state === 'silence') {
      vad.noiseFloor = vadConfig.noiseFloorAlpha * vad.noiseFloor + 
                       (1 - vadConfig.noiseFloorAlpha) * energy;
    }
    
    // Smooth energy with history
    vad.energyHistory.push(energy);
    if (vad.energyHistory.length > vadConfig.energyHistorySize) {
      vad.energyHistory.shift();
    }
    const smoothedEnergy = vad.energyHistory.reduce((a, b) => a + b, 0) / vad.energyHistory.length;
    
    // Adaptive threshold
    const adaptiveThreshold = Math.max(
      vadConfig.energyThreshold,
      vad.noiseFloor * 3.0
    );
    
    const isSpeech = smoothedEnergy > adaptiveThreshold;
    const minSpeechFrames = Math.ceil(vadConfig.minSpeechMs / vadConfig.frameSizeMs);
    const minSilenceFrames = Math.ceil(vadConfig.minSilenceMs / vadConfig.frameSizeMs);
    const maxSpeechFrames = Math.ceil(vadConfig.maxSpeechMs / vadConfig.frameSizeMs);
    const postSpeechPadFrames = Math.ceil(vadConfig.postSpeechPadMs / vadConfig.frameSizeMs);
    
    // VAD state machine
    switch (vad.state) {
      case 'silence':
        if (isSpeech) {
          vad.state = 'speech';
          vad.speechFrameCount = 1;
          vad.silenceFrameCount = 0;
          
          // Add pre-speech padding
          pcmChunksRef.current = [...vad.frameBuffer];
          pcmChunksRef.current.push(samples);
        } else {
          // Buffer for pre-speech padding
          vad.frameBuffer.push(samples);
          if (vad.frameBuffer.length > vad.maxBufferFrames) {
            vad.frameBuffer.shift();
          }
        }
        break;
        
      case 'speech':
        pcmChunksRef.current.push(samples);
        
        if (isSpeech) {
          vad.speechFrameCount++;
          vad.silenceFrameCount = 0;
          
          // Max speech duration check
          if (vad.speechFrameCount >= maxSpeechFrames) {
            console.log('[VAD] Max speech duration reached');
            sendAudio();
            resetVAD();
          }
        } else {
          vad.silenceFrameCount++;
          
          // Transition to post_speech
          if (vad.silenceFrameCount >= minSilenceFrames) {
            if (vad.speechFrameCount >= minSpeechFrames) {
              vad.state = 'post_speech';
              vad.silenceFrameCount = 0;
            } else {
              // Too short, false alarm
              console.log('[VAD] Speech too short, ignoring');
              resetVAD();
            }
          }
        }
        break;
        
      case 'post_speech':
        pcmChunksRef.current.push(samples);
        vad.silenceFrameCount++;
        
        // Check if speech resumed
        if (isSpeech) {
          vad.state = 'speech';
          vad.silenceFrameCount = 0;
        } else if (vad.silenceFrameCount >= postSpeechPadFrames) {
          // End of speech confirmed
          console.log('[VAD] End of speech detected');
          sendAudio();
          resetVAD();
        }
        break;
    }
    
    // Update UI state
    setVadState({
      state: vad.state,
      speechFrames: vad.speechFrameCount,
      silenceFrames: vad.silenceFrameCount,
      energy: smoothedEnergy,
      noiseFloor: vad.noiseFloor
    });
  }, [vadConfig, state]);

  const computeEnergy = (samples: Int16Array): number => {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      const normalized = samples[i] / 32768.0;
      sum += normalized * normalized;
    }
    return Math.sqrt(sum / samples.length);
  };

  const handleBargeIn = useCallback(() => {
    console.log('[VoiceAssistant] Barge-in: Stopping AI and clearing audio');
    
    // Stop all audio playback immediately
    stopAllAudio();
    
    // Send barge-in signal to backend
    socketRef.current?.emit('bargeIn', {
      sessionId: sessionIdRef.current
    });
    
    // Reset to listening state
    resetVAD();
    recordingRef.current = true;
    setState('listening');
    setDisplayText('');
    setIsResponseComplete(true);
  }, []);

  const stopAllAudio = useCallback(() => {
    // Clear audio queue
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    
    // Stop any currently playing audio
    if (audioContextRef.current) {
      try {
        // Create a new audio context to force stop all audio
        const currentTime = audioContextRef.current.currentTime;
        // All scheduled sources will be stopped when we clear the queue
        console.log('[VoiceAssistant] Audio playback stopped');
      } catch (err) {
        console.error('[VoiceAssistant] Error stopping audio:', err);
      }
    }
  }, []);

  const resetVAD = () => {
    console.log('[VoiceAssistant] Resetting VAD');
    vadStateRef.current = {
      state: 'silence',
      speechFrameCount: 0,
      silenceFrameCount: 0,
      noiseFloor: 0.001,
      energyHistory: [],
      frameBuffer: [],
      maxBufferFrames: Math.ceil(vadConfig.preSpeechPadMs / vadConfig.frameSizeMs) + 5
    };
    pcmChunksRef.current = [];
    setVadState({
      state: 'silence',
      speechFrames: 0,
      silenceFrames: 0,
      energy: 0,
      noiseFloor: 0.001
    });
  };

  const sendAudio = useCallback(() => {
    if (pcmChunksRef.current.length === 0) return;

    // Calculate total size
    const totalSamples = pcmChunksRef.current.reduce((sum, chunk) => sum + chunk.length, 0);
    const totalBytes = totalSamples * 2; // Int16 = 2 bytes per sample
    
    // Merge all chunks
    const merged = new Int16Array(totalSamples);
    let offset = 0;
    for (const chunk of pcmChunksRef.current) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    
    console.log(`[VoiceAssistant] Sending audio: ${totalBytes} bytes (${(totalBytes / 32000).toFixed(2)}s)`);
    
    // Send as buffer
    const buffer = new Uint8Array(merged.buffer);
    socketRef.current?.emit('endOfSpeech', {
      sessionId: sessionIdRef.current,
      audioBuffer: buffer,
      isPCM: true
    });
    
    pcmChunksRef.current = [];
  }, []);

  const playAudioChunk = useCallback(async (chunk: ArrayBuffer) => {
    if (!audioContextRef.current) return;

    try {
      // Decode audio with error handling
      const audioBuffer = await audioContextRef.current.decodeAudioData(chunk.slice(0));
      audioQueueRef.current.push(audioBuffer);

      if (!isPlayingRef.current) {
        playNextChunk();
      }
    } catch (err) {
      console.error('[VoiceAssistant] Audio decode error:', err);
      // Continue playing other chunks even if one fails
    }
  }, []);

  const playNextChunk = useCallback(() => {
    if (!audioContextRef.current || audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const buffer = audioQueueRef.current.shift()!;
    const source = audioContextRef.current.createBufferSource();
    
    // Create gain node for volume control
    const gainNode = audioContextRef.current.createGain();
    gainNode.gain.value = 1.0;
    
    source.buffer = buffer;
    source.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    source.onended = () => {
      playNextChunk();
    };

    source.start();
  }, []);

  const cleanup = useCallback(() => {
    recordingRef.current = false;
    
    if (rawStreamRef.current) {
      rawStreamRef.current.getTracks().forEach(track => track.stop());
      rawStreamRef.current = null;
    }
    
    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    audioQueueRef.current = [];
    pcmChunksRef.current = [];
    resetVAD();
  }, []);

  const toggleVoiceAssistant = useCallback(async () => {
    console.log('[VoiceAssistant] Toggle clicked, current isActive:', isActive);
    if (!isActive) {
      setIsActive(true);
      setIsModalOpen(true);
      await startListening();
    } else {
      setIsActive(false);
      setIsModalOpen(false);
      stopListening();
      setState('idle');
      setDisplayText('');
    }
  }, [isActive, startListening, stopListening]);

  const handleMicToggle = useCallback(async () => {
    if (!isActive) {
      setIsActive(true);
      await startListening();
    } else {
      // If listening, stop and process
      if (state === 'listening') {
        stopListening();
      } else {
        // If speaking/processing, interrupt
        setIsActive(false);
        stopListening();
        setState('idle');
        setDisplayText('');
      }
    }
  }, [isActive, state, startListening, stopListening]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setIsActive(false);
    stopListening();
    setState('idle');
    setDisplayText('');
    setIsResponseComplete(false);
  }, [stopListening]);

  // Map VoiceState to OrbState
  const getOrbState = (): OrbState => {
    if (!isActive) return 'idle';
    switch (state) {
      case 'listening':
        return 'listening';
      case 'processing':
        return 'thinking';
      case 'speaking':
        return 'speaking';
      default:
        return 'idle';
    }
  };

  const getStateInfo = () => {
    const orbState = getOrbState();
    const stateInfo = {
      idle: { label: 'How can I help you?', sub: 'Tap the orb to start', color: 'rgba(167,139,250,0.9)' },
      listening: { label: 'Listening...', sub: 'Speak clearly', color: 'rgba(103,206,230,0.9)' },
      thinking: { label: 'Thinking...', sub: 'Processing your request', color: 'rgba(251,191,36,0.9)' },
      speaking: { 
        label: isResponseComplete ? 'Response Complete' : 'Responding...', 
        sub: '', 
        color: 'rgba(52,211,153,0.9)' 
      },
    };
    return stateInfo[orbState];
  };

  return (
    <>
      {/* Small Floating Orb Button */}
      <div 
        className="voice-assistant-container"
        title="Open Voice Assistant"
        onClick={() => {
          setIsModalOpen(true);
          if (!isActive) {
            toggleVoiceAssistant();
          }
        }}
      >
        <AnimatedOrb
          state={isActive ? getOrbState() : 'idle'}
          audioLevel={vadState.energy}
          size={80}
          onClick={() => {}}
        />
      </div>

      {/* Full Screen Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="voice-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                handleCloseModal();
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="voice-modal-content"
            >
              {/* Close Button */}
              <button
                onClick={handleCloseModal}
                className="voice-modal-close"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Main Orb Stage */}
              <div className="voice-modal-stage">
                {/* Decorative rings */}
                <div className="voice-modal-rings">
                  <motion.div
                    className="voice-ring voice-ring-outer"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.div
                    className="voice-ring voice-ring-inner"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                  />
                </div>

                {/* Large Animated Orb */}
                <AnimatedOrb
                  state={getOrbState()}
                  audioLevel={vadState.energy}
                  size={300}
                  onClick={handleMicToggle}
                />

                {/* State indicator dot */}
                <motion.div
                  className="voice-state-dot"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: state === 'idle' ? 3 : 1.2, repeat: Infinity }}
                  style={{ background: getStateInfo().color, boxShadow: `0 0 8px ${getStateInfo().color}` }}
                />
              </div>

              {/* Status / Transcript Area */}
              <div className="voice-modal-status">
                <AnimatePresence mode="wait">
                  {state !== 'speaking' ? (
                    <motion.div
                      key={state}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className="voice-status-content"
                    >
                      <p className="voice-status-label" style={{ color: getStateInfo().color }}>
                        {getStateInfo().label}
                        {(state === 'listening' || state === 'processing') && (
                          <span className="voice-dots">
                            {[0, 1, 2].map(i => (
                              <motion.span
                                key={i}
                                className="voice-dot"
                                animate={{ opacity: [0.2, 1, 0.2], y: [0, -3, 0] }}
                                transition={{
                                  duration: state === 'processing' ? 0.7 : 1.1,
                                  delay: i * (state === 'processing' ? 0.12 : 0.18),
                                  repeat: Infinity,
                                }}
                              />
                            ))}
                          </span>
                        )}
                      </p>
                      {getStateInfo().sub && (
                        <p className="voice-status-sub">{getStateInfo().sub}</p>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="speaking"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="voice-transcript-container"
                    >
                      <p className="voice-status-label" style={{ color: getStateInfo().color }}>
                        {getStateInfo().label}
                      </p>
                      {displayText && (
                        <div className="voice-transcript-box">
                          <p className="voice-transcript-text">
                            {displayText}
                            <motion.span
                              className="voice-cursor"
                              animate={{ opacity: [0, 1, 0] }}
                              transition={{ duration: 0.75, repeat: Infinity }}
                            />
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Waveform Visualization */}
              <div className="voice-waveform-container">
                <AnimatePresence>
                  {(state === 'listening' || state === 'speaking') && (
                    <motion.div
                      initial={{ opacity: 0, scaleY: 0.3 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      exit={{ opacity: 0, scaleY: 0.3 }}
                      transition={{ duration: 0.3 }}
                      className="voice-waveform"
                    >
                      {Array.from({ length: 28 }, (_, i) => {
                        const bar = Math.max(0.1, vadState.energy * (0.3 + Math.abs(Math.sin(i * 0.72)) * 0.7));
                        return (
                          <motion.div
                            key={i}
                            className="voice-wave-bar"
                            style={{
                              background: state === 'listening'
                                ? `rgba(6,182,212,${0.4 + bar * 0.6})`
                                : `rgba(52,211,153,${0.4 + bar * 0.6})`,
                            }}
                            animate={{ height: Math.max(3, bar * 36 + 3) }}
                            transition={{ duration: 0.08, ease: 'easeOut' }}
                          />
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Hint Text */}
              <AnimatePresence mode="wait">
                <motion.p
                  key={state}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="voice-hint-text"
                >
                  {state === 'idle' ? 'Tap the orb to start' :
                   state === 'listening' ? 'Tap when you\'re done' :
                   state === 'processing' ? 'Processing...' :
                   'Tap to interrupt'}
                </motion.p>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
