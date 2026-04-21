/**
 * ElevenLabs Text-to-Speech service with optimized streaming and audio quality.
 * Implements chunked delivery with backpressure handling.
 */
class ElevenLabsService {
  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY;
    this.baseUrl = 'https://api.elevenlabs.io/v1';
    this.model = 'eleven_turbo_v2_5';
    this.latency = 2; // Optimized for lower latency (0-4 scale)

    // Optimized voice settings for clarity
    this.voiceSettings = {
      stability: 0.50, // Increased for more consistent voice
      similarity_boost: 0.75, // Slightly reduced for better clarity
      style: 0.0,
      use_speaker_boost: true
    };
    
    // Chunk size for streaming (in bytes)
    this.chunkSize = 4096; // Optimal chunk size for smooth playback
  }

  /**
   * Stream TTS audio with optimized chunking and backpressure handling.
   */
  async streamTTS(text, voiceId = null, opts = {}) {
    const { onChunk, onDone, signal } = opts;
    const selectedVoiceId = voiceId || process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';

    console.log(`[ElevenLabs] Streaming TTS for voice: ${selectedVoiceId}`);
    console.log(`[ElevenLabs] Text length: ${text.length} chars`);

    // Use PCM format for better quality and lower latency
    const url =
      `${this.baseUrl}/text-to-speech/${selectedVoiceId}/stream` +
      `?optimize_streaming_latency=${this.latency}` +
      `&output_format=pcm_16000`; // PCM 16kHz for consistency

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'audio/pcm',
        'Content-Type': 'application/json',
        'xi-api-key': this.apiKey
      },
      body: JSON.stringify({
        text: this.preprocessText(text),
        model_id: this.model,
        voice_settings: this.voiceSettings
      }),
      signal
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '(unreadable)');
      console.error(`[ElevenLabs] TTS Error ${response.status}:`, errBody);
      
      if (response.status === 401) {
        throw new Error(`ElevenLabs API key is invalid or expired`);
      } else if (response.status === 404) {
        throw new Error(`Voice ID "${selectedVoiceId}" not found. Check your ELEVENLABS_VOICE_ID in .env`);
      } else if (response.status === 429) {
        throw new Error(`ElevenLabs rate limit exceeded. Please wait and try again.`);
      }
      
      throw new Error(`ElevenLabs TTS ${response.status}: ${errBody}`);
    }

    const reader = response.body.getReader();
    let totalBytes = 0;
    let buffer = new Uint8Array(0);

    try {
      while (true) {
        if (signal?.aborted) break;

        const { done, value } = await reader.read();
        if (done) break;

        if (value && value.length > 0) {
          totalBytes += value.length;
          
          // Accumulate into buffer
          const newBuffer = new Uint8Array(buffer.length + value.length);
          newBuffer.set(buffer);
          newBuffer.set(value, buffer.length);
          buffer = newBuffer;
          
          // Send chunks of optimal size
          while (buffer.length >= this.chunkSize) {
            const chunk = buffer.slice(0, this.chunkSize);
            buffer = buffer.slice(this.chunkSize);
            
            // Convert PCM to WAV for playback
            const wavChunk = this.pcmToWav(Buffer.from(chunk));
            onChunk?.(wavChunk);
            
            // Small delay for backpressure (prevents buffer overflow)
            await new Promise(resolve => setImmediate(resolve));
          }
        }
      }
      
      // Send remaining buffer
      if (buffer.length > 0) {
        const wavChunk = this.pcmToWav(Buffer.from(buffer));
        onChunk?.(wavChunk);
      }
    } finally {
      reader.releaseLock();
    }

    onDone?.();
    console.log(`[ElevenLabs] TTS complete: ${totalBytes} bytes streamed`);
    return totalBytes;
  }

  /**
   * Preprocess text for better TTS quality.
   */
  preprocessText(text) {
    return text
      .trim()
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/\.{2,}/g, '...') // Normalize ellipsis
      .replace(/([.!?])\1+/g, '$1'); // Remove repeated punctuation
  }

  /**
   * Convert PCM to WAV format for browser playback.
   */
  pcmToWav(pcmBuffer) {
    const sampleRate = 16000;
    const channels = 1;
    const bitDepth = 16;
    const dataSize = pcmBuffer.length;
    const blockAlign = channels * (bitDepth / 8);
    const byteRate = sampleRate * blockAlign;

    const wav = Buffer.allocUnsafe(44 + dataSize);

    // RIFF chunk
    wav.write('RIFF', 0, 'ascii');
    wav.writeUInt32LE(36 + dataSize, 4);
    wav.write('WAVE', 8, 'ascii');

    // fmt sub-chunk
    wav.write('fmt ', 12, 'ascii');
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20); // PCM
    wav.writeUInt16LE(channels, 22);
    wav.writeUInt32LE(sampleRate, 24);
    wav.writeUInt32LE(byteRate, 28);
    wav.writeUInt16LE(blockAlign, 32);
    wav.writeUInt16LE(bitDepth, 34);

    // data sub-chunk
    wav.write('data', 36, 'ascii');
    wav.writeUInt32LE(dataSize, 40);
    pcmBuffer.copy(wav, 44);

    return wav;
  }

  /**
   * Fetch available voices from ElevenLabs.
   */
  async getVoices() {
    const res = await fetch(`${this.baseUrl}/voices`, {
      headers: { 'xi-api-key': this.apiKey }
    });
    if (!res.ok) throw new Error(`Failed to fetch voices: ${res.status}`);
    const data = await res.json();
    return data.voices.map(v => ({
      voice_id: v.voice_id,
      name: v.name,
      category: v.category,
      description: v.description
    }));
  }

  getVoiceForLanguage(_language) {
    return process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';
  }
}

module.exports = { ElevenLabsService };
