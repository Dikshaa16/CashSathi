/**
 * Professional Voice Activity Detection (VAD) with WebRTC-inspired algorithm.
 * Implements energy-based detection with noise floor adaptation and smoothing.
 */
class VADProcessor {
  constructor(config = {}) {
    // Core VAD parameters
    this.sampleRate = config.sampleRate || 16000;
    this.frameSizeMs = config.frameSizeMs || 30; // 30ms frames (industry standard)
    this.frameSizeSamples = Math.floor((this.sampleRate * this.frameSizeMs) / 1000);
    
    // Energy thresholds
    this.energyThreshold = config.energyThreshold || 0.015; // Adjusted for better sensitivity
    this.silenceThreshold = config.silenceThreshold || 0.008;
    
    // Timing parameters
    this.minSpeechFrames = Math.ceil(config.minSpeechMs || 300 / this.frameSizeMs);
    this.minSilenceFrames = Math.ceil(config.minSilenceMs || 500 / this.frameSizeMs);
    this.maxSpeechFrames = Math.ceil(config.maxSpeechMs || 30000 / this.frameSizeMs);
    this.preSpeechPadFrames = Math.ceil(config.preSpeechPadMs || 200 / this.frameSizeMs);
    this.postSpeechPadFrames = Math.ceil(config.postSpeechPadMs || 300 / this.frameSizeMs);
    
    // State tracking
    this.state = 'silence'; // 'silence', 'speech', 'post_speech'
    this.speechFrameCount = 0;
    this.silenceFrameCount = 0;
    this.totalFrameCount = 0;
    
    // Noise floor adaptation
    this.noiseFloor = 0.001;
    this.noiseFloorAlpha = 0.95; // Exponential moving average factor
    
    // Frame buffer for pre-speech padding
    this.frameBuffer = [];
    this.maxBufferFrames = this.preSpeechPadFrames + 5;
    
    // Smoothing
    this.energyHistory = [];
    this.energyHistorySize = 3;
  }

  /**
   * Process audio frame and return VAD decision.
   * @param {Int16Array} samples - Audio samples
   * @returns {Object} { isSpeech, energy, state, shouldFlush }
   */
  processFrame(samples) {
    const energy = this.computeEnergy(samples);
    
    // Update noise floor during silence
    if (this.state === 'silence') {
      this.noiseFloor = this.noiseFloorAlpha * this.noiseFloor + 
                        (1 - this.noiseFloorAlpha) * energy;
    }
    
    // Smooth energy with history
    this.energyHistory.push(energy);
    if (this.energyHistory.length > this.energyHistorySize) {
      this.energyHistory.shift();
    }
    const smoothedEnergy = this.energyHistory.reduce((a, b) => a + b) / this.energyHistory.length;
    
    // Adaptive threshold based on noise floor
    const adaptiveThreshold = Math.max(
      this.energyThreshold,
      this.noiseFloor * 3.0
    );
    
    const isSpeech = smoothedEnergy > adaptiveThreshold;
    let shouldFlush = false;
    
    // State machine
    switch (this.state) {
      case 'silence':
        if (isSpeech) {
          this.state = 'speech';
          this.speechFrameCount = 1;
          this.silenceFrameCount = 0;
        } else {
          // Buffer frames for pre-speech padding
          this.frameBuffer.push(samples);
          if (this.frameBuffer.length > this.maxBufferFrames) {
            this.frameBuffer.shift();
          }
        }
        break;
        
      case 'speech':
        if (isSpeech) {
          this.speechFrameCount++;
          this.silenceFrameCount = 0;
          
          // Max speech duration check
          if (this.speechFrameCount >= this.maxSpeechFrames) {
            shouldFlush = true;
            this.reset();
          }
        } else {
          this.silenceFrameCount++;
          
          // Transition to post_speech after enough silence
          if (this.silenceFrameCount >= this.minSilenceFrames) {
            if (this.speechFrameCount >= this.minSpeechFrames) {
              this.state = 'post_speech';
              this.silenceFrameCount = 0;
            } else {
              // Too short, false alarm
              this.reset();
            }
          }
        }
        break;
        
      case 'post_speech':
        this.silenceFrameCount++;
        
        // Check if speech resumed
        if (isSpeech) {
          this.state = 'speech';
          this.silenceFrameCount = 0;
        } else if (this.silenceFrameCount >= this.postSpeechPadFrames) {
          // End of speech confirmed
          shouldFlush = true;
          this.reset();
        }
        break;
    }
    
    this.totalFrameCount++;
    
    return {
      isSpeech: this.state === 'speech' || this.state === 'post_speech',
      energy: smoothedEnergy,
      state: this.state,
      shouldFlush,
      noiseFloor: this.noiseFloor,
      threshold: adaptiveThreshold,
      speechFrames: this.speechFrameCount,
      silenceFrames: this.silenceFrameCount
    };
  }

  /**
   * Compute RMS energy of audio samples.
   */
  computeEnergy(samples) {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      const normalized = samples[i] / 32768.0;
      sum += normalized * normalized;
    }
    return Math.sqrt(sum / samples.length);
  }

  /**
   * Get buffered pre-speech frames.
   */
  getPreSpeechFrames() {
    return this.frameBuffer.slice(-this.preSpeechPadFrames);
  }

  /**
   * Reset VAD state.
   */
  reset() {
    this.state = 'silence';
    this.speechFrameCount = 0;
    this.silenceFrameCount = 0;
    this.frameBuffer = [];
    this.energyHistory = [];
  }

  /**
   * Get current VAD statistics.
   */
  getStats() {
    return {
      state: this.state,
      speechFrames: this.speechFrameCount,
      silenceFrames: this.silenceFrameCount,
      totalFrames: this.totalFrameCount,
      noiseFloor: this.noiseFloor.toFixed(6),
      energyHistory: this.energyHistory.map(e => e.toFixed(6))
    };
  }
}

module.exports = { VADProcessor };
