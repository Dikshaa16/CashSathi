const Groq = require('groq-sdk');

// Sentence boundary: ends with . ! ? … followed by whitespace, OR at very end.
const SENTENCE_BOUNDARY = /[.!?。！？…]+(?:\s+|$)/;
const MIN_SENTENCE_LENGTH = 15;

/**
 * Groq LLM service with true streaming and non-blocking sentence detection.
 * Optimized for FINSATHI financial assistant conversations.
 */
class GroqService {
  constructor() {
    this.client = new Groq({ apiKey: process.env.GROQ_API_KEY });
    this.history = new Map();
    this.maxHistory = 8;
  }

  /**
   * Stream a response sentence-by-sentence for financial queries.
   */
  async streamWithSentences(text, sessionId, language, opts = {}) {
    const { onToken, onSentence, signal } = opts;

    const messages = [
      { role: 'system', content: this._systemPrompt(language) },
      ...this._getHistory(sessionId),
      { role: 'user', content: text }
    ];

    const stream = await this.client.chat.completions.create({
      messages,
      model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
      max_tokens: 200,
      temperature: 0.6,
      stream: true
    });

    let buffer = '';
    let fullResponse = '';

    for await (const chunk of stream) {
      if (signal?.aborted) break;

      const token = chunk.choices[0]?.delta?.content ?? '';
      if (!token) continue;

      buffer += token;
      fullResponse += token;
      onToken?.(token);

      // Extract complete sentences
      let match;
      while ((match = SENTENCE_BOUNDARY.exec(buffer)) !== null) {
        const end = match.index + match[0].length;
        const sentence = buffer.slice(0, end).trim();
        buffer = buffer.slice(end);

        if (sentence.length >= MIN_SENTENCE_LENGTH) {
          onSentence?.(sentence);
        }
      }
    }

    // Flush remaining buffer
    const tail = buffer.trim();
    if (tail.length > 0) {
      onSentence?.(tail);
    }

    if (!signal?.aborted && fullResponse.trim()) {
      this._updateHistory(sessionId, text, fullResponse.trim());
    }

    return fullResponse;
  }

  clearHistory(sessionId) {
    this.history.delete(sessionId);
  }

  _systemPrompt(language) {
    const instructions = {
      en: 'Respond in English.',
      hi: 'हिंदी में जवाब दें।',
      es: 'Responde en español.',
      fr: 'Répondez en français.',
      de: 'Antworte auf Deutsch.',
    };

    const langInstr = instructions[language] || instructions.en;

    return (
      'You are FINSATHI, a friendly Gen Z financial assistant. ' +
      'Help users with budgeting, savings goals, expense tracking, and financial advice. ' +
      'Keep answers SHORT: 1-3 sentences maximum, under 60 words. ' +
      'Be conversational, supportive, and use simple language. ' +
      'Never use markdown, bullet points, or numbered lists — plain prose only. ' +
      langInstr
    );
  }

  _getHistory(sessionId) {
    return this.history.get(sessionId) ?? [];
  }

  _updateHistory(sessionId, userMsg, assistantMsg) {
    let hist = this._getHistory(sessionId);
    hist.push(
      { role: 'user', content: userMsg },
      { role: 'assistant', content: assistantMsg }
    );
    const maxMessages = this.maxHistory * 2;
    if (hist.length > maxMessages) {
      hist = hist.slice(-maxMessages);
    }
    this.history.set(sessionId, hist);
  }
}

module.exports = { GroqService };
