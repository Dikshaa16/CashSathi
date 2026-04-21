/**
 * Professional audio processing with noise gate, normalization, and format handling.
 */
class AudioProcessor {
  constructor() {
    this.sampleRate = 16000;
    this.channels = 1;
    this.bitDepth = 16;
    
    // Audio processing parameters
    this.noiseGateThreshold = 0.005; // Noise gate threshold
    this.targetRMS = 0.15; // Target RMS for normalization
    this.maxGain = 4.0; // Maximum gain multiplier
    this.dcBlockAlpha = 0.995; // DC blocking filter coefficient
  }

  /**
   * Build high-quality WAV file from raw PCM Int16 data with preprocessing.
   */
  buildWavFromPCM(pcmBuffer, options = {}) {
    if (!Buffer.isBuffer(pcmBuffer)) {
      pcmBuffer = Buffer.from(pcmBuffer);
    }
    
    // Apply audio preprocessing if enabled
    if (options.preprocess !== false) {
      pcmBuffer = this.preprocessAudio(pcmBuffer);
    }
    
    const dataSize = pcmBuffer.length;
    const blockAlign = this.channels * (this.bitDepth / 8);
    const byteRate = this.sampleRate * blockAlign;

    const wav = Buffer.allocUnsafe(44 + dataSize);

    // RIFF chunk
    wav.write('RIFF', 0, 'ascii');
    wav.writeUInt32LE(36 + dataSize, 4);
    wav.write('WAVE', 8, 'ascii');

    // fmt sub-chunk
    wav.write('fmt ', 12, 'ascii');
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20); // PCM format
    wav.writeUInt16LE(this.channels, 22);
    wav.writeUInt32LE(this.sampleRate, 24);
    wav.writeUInt32LE(byteRate, 28);
    wav.writeUInt16LE(blockAlign, 32);
    wav.writeUInt16LE(this.bitDepth, 34);

    // data sub-chunk
    wav.write('data', 36, 'ascii');
    wav.writeUInt32LE(dataSize, 40);
    pcmBuffer.copy(wav, 44);

    return wav;
  }

  /**
   * Preprocess audio: DC blocking, noise gate, and normalization.
   */
  preprocessAudio(pcmBuffer) {
    const samples = new Int16Array(
      pcmBuffer.buffer,
      pcmBuffer.byteOffset,
      Math.floor(pcmBuffer.byteLength / 2)
    );
    
    const processed = new Int16Array(samples.length);
    let dcOffset = 0;
    
    // First pass: DC blocking and noise gate
    for (let i = 0; i < samples.length; i++) {
      const input = samples[i] / 32768.0;
      
      // DC blocking filter (high-pass)
      const filtered = input - dcOffset;
      dcOffset = dcOffset * this.dcBlockAlpha + input * (1 - this.dcBlockAlpha);
      
      // Noise gate
      const gated = Math.abs(filtered) > this.noiseGateThreshold ? filtered : 0;
      
      processed[i] = Math.max(-32768, Math.min(32767, gated * 32768));
    }
    
    // Second pass: Normalize audio level
    const rms = this.computeRMS(Buffer.from(processed.buffer));
    if (rms > 0.01) { // Only normalize if there's significant audio
      const gain = Math.min(this.maxGain, this.targetRMS / rms);
      
      for (let i = 0; i < processed.length; i++) {
        const amplified = processed[i] * gain;
        processed[i] = Math.max(-32768, Math.min(32767, amplified));
      }
    }
    
    return Buffer.from(processed.buffer);
  }

  /**
   * Detect audio format from magic bytes.
   */
  detectFormat(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return 'pcm';

    if (buffer[0] === 0x1A && buffer[1] === 0x45 &&
        buffer[2] === 0xDF && buffer[3] === 0xA3) return 'webm';

    if (buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WAVE') return 'wav';

    if (buffer[0] === 0xFF && (buffer[1] & 0xE0) === 0xE0) return 'mp3';

    if (buffer.length >= 8 &&
        buffer.toString('ascii', 4, 8) === 'ftyp') return 'mp4';

    if (buffer.toString('ascii', 0, 4) === 'OggS') return 'ogg';

    return 'pcm';
  }

  /**
   * Compute RMS energy of PCM Int16 buffer.
   */
  computeRMS(pcmBuffer) {
    if (!Buffer.isBuffer(pcmBuffer) || pcmBuffer.length < 2) return 0;
    const samples = new Int16Array(
      pcmBuffer.buffer,
      pcmBuffer.byteOffset,
      Math.floor(pcmBuffer.byteLength / 2)
    );
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      const norm = samples[i] / 32768;
      sum += norm * norm;
    }
    return Math.sqrt(sum / samples.length);
  }

  /**
   * Validate audio buffer quality and size.
   */
  isValidAudio(buffer, minDurationMs = 200) {
    if (!Buffer.isBuffer(buffer)) return false;
    
    const minBytes = Math.floor((this.sampleRate * minDurationMs * 2) / 1000);
    if (buffer.length < minBytes) return false;
    
    // Check if audio has sufficient energy
    const rms = this.computeRMS(buffer);
    return rms > 0.001; // Minimum energy threshold
  }

  /**
   * Resample audio buffer (simple linear interpolation).
   */
  resample(pcmBuffer, fromRate, toRate) {
    if (fromRate === toRate) return pcmBuffer;
    
    const samples = new Int16Array(
      pcmBuffer.buffer,
      pcmBuffer.byteOffset,
      Math.floor(pcmBuffer.byteLength / 2)
    );
    
    const ratio = fromRate / toRate;
    const newLength = Math.floor(samples.length / ratio);
    const resampled = new Int16Array(newLength);
    
    for (let i = 0; i < newLength; i++) {
      const srcIndex = i * ratio;
      const srcIndexFloor = Math.floor(srcIndex);
      const srcIndexCeil = Math.min(srcIndexFloor + 1, samples.length - 1);
      const fraction = srcIndex - srcIndexFloor;
      
      resampled[i] = Math.round(
        samples[srcIndexFloor] * (1 - fraction) + 
        samples[srcIndexCeil] * fraction
      );
    }
    
    return Buffer.from(resampled.buffer);
  }
}

module.exports = { AudioProcessor };
