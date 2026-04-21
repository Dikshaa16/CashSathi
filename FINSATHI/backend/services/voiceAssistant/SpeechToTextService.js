/**
 * Speech-to-Text via Groq Whisper API.
 * Supports WAV, WebM, MP3, MP4, OGG formats.
 */
class SpeechToTextService {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY;
    this.model = 'whisper-large-v3-turbo';
    this.timeoutMs = 10000;
    this.endpoint = 'https://api.groq.com/openai/v1/audio/transcriptions';
  }

  /**
   * Transcribe audio buffer to text.
   */
  async transcribeAudio(audioBuffer, language = 'auto') {
    if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length < 512) {
      throw new Error('Audio buffer is invalid or too short (< 512 bytes)');
    }

    const ctrl = new AbortController();
    const tId = setTimeout(() => ctrl.abort(), this.timeoutMs);
    const { filename, contentType } = this._fileInfo(audioBuffer);

    try {
      const form = new FormData();
      const blob = new Blob([audioBuffer], { type: contentType });

      form.append('file', blob, filename);
      form.append('model', this.model);
      form.append('response_format', 'json');
      form.append('temperature', '0');

      if (language && language !== 'auto') {
        form.append('language', language);
      }

      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
        body: form,
        signal: ctrl.signal
      });

      if (!res.ok) {
        const body = await res.text().catch(() => '(unreadable)');
        throw new Error(`Whisper API ${res.status}: ${body}`);
      }

      const json = await res.json();
      const text = (json.text || '').trim();

      return {
        text,
        language: json.language || 'en',
        confidence: 1.0
      };

    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Speech-to-text timed out after ' + this.timeoutMs + 'ms');
      }
      throw err;
    } finally {
      clearTimeout(tId);
    }
  }

  _fileInfo(buffer) {
    const format = this._detectFormat(buffer);
    const map = {
      wav: { filename: 'audio.wav', contentType: 'audio/wav' },
      webm: { filename: 'audio.webm', contentType: 'audio/webm' },
      mp3: { filename: 'audio.mp3', contentType: 'audio/mpeg' },
      mp4: { filename: 'audio.mp4', contentType: 'audio/mp4' },
      ogg: { filename: 'audio.ogg', contentType: 'audio/ogg' }
    };
    return map[format] || map.webm;
  }

  _detectFormat(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return 'webm';
    if (buffer[0] === 0x1A && buffer[1] === 0x45 &&
        buffer[2] === 0xDF && buffer[3] === 0xA3) return 'webm';
    if (buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WAVE') return 'wav';
    if (buffer[0] === 0xFF && (buffer[1] & 0xE0) === 0xE0) return 'mp3';
    if (buffer.length >= 8 &&
        buffer.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
    if (buffer.toString('ascii', 0, 4) === 'OggS') return 'ogg';
    return 'webm';
  }
}

module.exports = { SpeechToTextService };
