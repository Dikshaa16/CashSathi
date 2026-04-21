const { franc } = require('franc');

/**
 * Language detection service using franc library.
 */
class LanguageDetector {
  constructor() {
    this.languageMap = {
      'eng': 'en', 'spa': 'es', 'fra': 'fr', 'deu': 'de',
      'ita': 'it', 'por': 'pt', 'pol': 'pl', 'tur': 'tr',
      'rus': 'ru', 'nld': 'nl', 'ces': 'cs', 'ara': 'ar',
      'cmn': 'zh', 'jpn': 'ja', 'hin': 'hi', 'kor': 'ko',
      'swe': 'sv', 'dan': 'da', 'nor': 'no', 'fin': 'fi'
    };
    
    this.lastDetectedLanguage = 'en';
    this.confidenceThreshold = 0.7;
  }

  detectLanguage(text) {
    try {
      if (!text || text.trim().length < 3) {
        return this.lastDetectedLanguage;
      }

      const detected = franc(text, { minLength: 3 });
      
      if (detected === 'und') {
        return this.lastDetectedLanguage;
      }

      const mappedLanguage = this.languageMap[detected] || 'en';
      this.lastDetectedLanguage = mappedLanguage;
      
      return mappedLanguage;
    } catch (error) {
      console.error('Language detection error:', error);
      return this.lastDetectedLanguage;
    }
  }

  getLanguageName(code) {
    const names = {
      'en': 'English', 'es': 'Spanish', 'fr': 'French', 'de': 'German',
      'it': 'Italian', 'pt': 'Portuguese', 'pl': 'Polish', 'tr': 'Turkish',
      'ru': 'Russian', 'nl': 'Dutch', 'cs': 'Czech', 'ar': 'Arabic',
      'zh': 'Chinese', 'ja': 'Japanese', 'hi': 'Hindi', 'ko': 'Korean'
    };
    
    return names[code] || 'Unknown';
  }

  isSupported(languageCode) {
    return Object.values(this.languageMap).includes(languageCode);
  }
}

module.exports = { LanguageDetector };
