import fetch from 'node-fetch';

const YARN_GPT_API_KEY = process.env.YARN_GPT_APIKEY;
const YARN_GPT_API_URL = 'https://api.yarn.gpt/api/v1';

/**
 * Generate speech from text using YarnGPT
 * @param {string} text - Text to convert to speech
 * @param {string} language - Language code (yoruba, hausa, nupe, english)
 * @returns {Promise<Object>} Speech generation result
 */
const generateSpeechWithYarnGPT = async (text, language) => {
  if (!YARN_GPT_API_KEY) {
    return { success: false, error: 'YarnGPT API key not configured' };
  }

  try {
    // Map language codes to YarnGPT supported languages
    const languageMap = {
      'Yoruba': 'yoruba',
      'Hausa': 'hausa',
      'Nupe': 'nupe',
      'English': 'english'
    };

    const yarnLanguage = languageMap[language] || 'english';

    const response = await fetch(`${YARN_GPT_API_URL}/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${YARN_GPT_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: text,
        language: yarnLanguage,
        format: 'mp3'
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        audioUrl: data.audio_url,
        audioData: data.audio_data // Base64 encoded audio if needed
      };
    } else {
      const errorText = await response.text();
      return { 
        success: false, 
        error: `YarnGPT API error: ${response.status} - ${errorText}` 
      };
    }
  } catch (error) {
    return { 
      success: false, 
      error: `YarnGPT generation error: ${error.message}` 
    };
  }
};

/**
 * Generate speech using browser Web Speech API as fallback
 * @param {string} text - Text to convert to speech
 * @param {string} language - Language code
 * @returns {Promise<Object>} Speech synthesis result
 */
const generateSpeechWithBrowserAPI = async (text, language) => {
  // This is a placeholder for browser-side implementation
  // In a real implementation, this would be handled on the frontend
  return {
    success: true,
    message: 'Speech synthesis available via browser Web Speech API',
    transcript: text,
    language: language
  };
};

/**
 * Generate speech with fallback chain: YarnGPT -> Browser API -> Transcript only
 * @param {Object} advice - Advice object containing english and local transcripts
 * @param {string} language - Farmer's preferred language
 * @returns {Promise<Object>} Final speech generation result
 */
const generateSpeechWithFallbacks = async (advice, language) => {
  // Try YarnGPT first
  if (YARN_GPT_API_KEY) {
    // Try English version first
    const englishResult = await generateSpeechWithYarnGPT(advice.english, 'English');
    if (englishResult.success) {
      // Try local language version
      const localResult = await generateSpeechWithYarnGPT(advice.local, language);
      return {
        success: true,
        englishAudio: englishResult.audioUrl,
        localAudio: localResult.success ? localResult.audioUrl : null,
        transcriptOnly: false
      };
    }
  }

  // Fallback to browser speech synthesis indication
  return {
    success: true,
    englishAudio: null,
    localAudio: null,
    transcriptOnly: true,
    message: 'Audio will be synthesized via browser or played as transcript'
  };
};

export { generateSpeechWithYarnGPT, generateSpeechWithBrowserAPI, generateSpeechWithFallbacks };