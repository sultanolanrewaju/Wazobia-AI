import crypto from 'crypto';
import fetch from 'node-fetch';

const YARN_GPT_API_URL = 'https://api.yarngpt.ai/api/v1';
const DEFAULT_VOICE = 'umar';

const FALLBACK_VOICES = [
  { name: 'umar', display_name: 'Umar', description: null, languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: true },
  { name: 'idera', display_name: 'Idera', description: 'Default voice', languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false },
  { name: 'femi', display_name: 'Femi', description: null, languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false },
  { name: 'zainab', display_name: 'Zainab', description: 'Soothing, gentle.', languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false },
  { name: 'osagie', display_name: 'Osagie', description: 'Smooth, calm.', languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false },
  { name: 'adaora', display_name: 'Adaora', description: 'Warm, Engaging.', languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false },
  { name: 'mary', display_name: 'Mary', description: 'Energetic, youthful.', languages: ['english', 'pidgin', 'hausa', 'yoruba', 'igbo'], default: false }
];

let cachedVoices = null;
let cachedVoicesAt = 0;
const VOICES_CACHE_TTL_MS = 10 * 60 * 1000;

const getYarnGptApiKey = () => process.env.YARN_GPT_APIKEY || process.env.YARNGPT_API_KEY;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch available YarnGPT voices (cached for 10 minutes)
 */
const getAvailableVoices = async () => {
  const apiKey = getYarnGptApiKey();
  if (!apiKey) {
    return FALLBACK_VOICES;
  }

  if (cachedVoices && Date.now() - cachedVoicesAt < VOICES_CACHE_TTL_MS) {
    return cachedVoices;
  }

  try {
    const response = await fetch(`${YARN_GPT_API_URL}/voices`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      const voices = Array.isArray(data) ? data : (data?.voices || data?.data || []);
      if (voices.length > 0) {
        cachedVoices = voices;
        cachedVoicesAt = Date.now();
        return voices;
      }
    }
  } catch (error) {
    console.warn('Failed to fetch YarnGPT voices:', error.message);
  }

  return cachedVoices || FALLBACK_VOICES;
};

/**
 * Resolve the YarnGPT voice ID to use (defaults to Umar)
 */
const resolveVoice = (requestedVoice) => {
  if (requestedVoice && typeof requestedVoice === 'string' && requestedVoice.trim()) {
    return requestedVoice.trim();
  }
  return process.env.YARNGPT_VOICE || DEFAULT_VOICE;
};

/**
 * Poll YarnGPT async TTS job until completed (or failed / timed out)
 */
const pollYarnGptJob = async (jobId, apiKey, maxWaitMs = 30000) => {
  const start = Date.now();
  let delayMs = 1000;

  while (Date.now() - start < maxWaitMs) {
    await sleep(delayMs);

    const statusResponse = await fetch(`${YARN_GPT_API_URL}/status/${jobId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    if (!statusResponse.ok) {
      const errText = await statusResponse.text();
      return {
        success: false,
        error: `YarnGPT status error: ${statusResponse.status} - ${errText}`
      };
    }

    const statusData = await statusResponse.json();
    if (statusData.status === 'completed' && statusData.audio_url) {
      return {
        success: true,
        jobId,
        voice: statusData.voice_name || null,
        audioUrl: statusData.audio_url,
        isDataUrl: false
      };
    }

    if (statusData.status === 'failed' || statusData.status === 'error' || statusData.error_code) {
      return {
        success: false,
        error: statusData.error_message || statusData.user_message || statusData.error_code || 'YarnGPT job failed'
      };
    }

    delayMs = Math.min(Math.round(delayMs * 1.5), 3500);
  }

  return {
    success: false,
    error: `YarnGPT job ${jobId} timed out after ${Math.round(maxWaitMs / 1000)}s`
  };
};

/**
 * Generate speech from text using YarnGPT async API (POST /api/v1/tts + GET /api/v1/status/{job_id})
 * @param {string} text - Text to convert to speech
 * @param {string} language - Language name (Yoruba, Hausa, English)
 * @param {string|null} voice - Optional specific YarnGPT voice ID (defaults to "umar")
 * @returns {Promise<Object>} Speech generation result
 */
const generateSpeechWithYarnGPT = async (text, language, voice = null) => {
  const apiKey = getYarnGptApiKey();
  if (!apiKey) {
    return { success: false, error: 'YarnGPT API key not configured' };
  }

  if (!text || !text.trim()) {
    return { success: false, error: 'No text provided for speech generation' };
  }

  try {
    const selectedVoice = resolveVoice(voice);
    const payload = {
      text: text.trim(),
      voice: selectedVoice,
      output_format: 'mp3'
    };

    const response = await fetch(`${YARN_GPT_API_URL}/tts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID()
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`YarnGPT API error (${response.status}):`, errorText);
      return {
        success: false,
        error: `YarnGPT API error: ${response.status} - ${errorText}`
      };
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('audio/')) {
      const arrayBuffer = await response.arrayBuffer();
      const base64Audio = Buffer.from(arrayBuffer).toString('base64');
      const mimeType = contentType.split(';')[0] || 'audio/mpeg';
      return {
        success: true,
        voice: selectedVoice,
        audioUrl: `data:${mimeType};base64,${base64Audio}`,
        isDataUrl: true
      };
    }

    const data = await response.json();

    // Standard YarnGPT async job response (202 Accepted with job_id)
    if (data.job_id) {
      if (data.status === 'completed' && data.audio_url) {
        return {
          success: true,
          jobId: data.job_id,
          voice: data.voice_name || selectedVoice,
          audioUrl: data.audio_url,
          isDataUrl: false
        };
      }

      const polled = await pollYarnGptJob(data.job_id, apiKey);
      return polled.success
        ? { ...polled, voice: polled.voice || selectedVoice }
        : polled;
    }

    if (data.audio_url || data.audio_data) {
      return {
        success: true,
        voice: selectedVoice,
        audioUrl: data.audio_url || null,
        audioData: data.audio_data || null,
        isDataUrl: false
      };
    }

    return {
      success: false,
      error: `Unexpected YarnGPT response: ${JSON.stringify(data)}`
    };
  } catch (error) {
    console.error('YarnGPT generation error:', error.message);
    return {
      success: false,
      error: `YarnGPT generation error: ${error.message}`
    };
  }
};

/**
 * Placeholder indicator for browser Web Speech API fallback
 */
const generateSpeechWithBrowserAPI = async (text, language) => {
  return {
    success: true,
    message: 'Speech synthesis available via browser Web Speech API',
    transcript: text,
    language
  };
};

/**
 * Generate speech with fallback chain: YarnGPT (Umar) -> Browser API -> Transcript only
 */
const generateSpeechWithFallbacks = async (advice, language, voice = null) => {
  if (getYarnGptApiKey()) {
    const selectedVoice = resolveVoice(voice);
    const localText = advice.local || advice.english;
    const localResult = await generateSpeechWithYarnGPT(localText, language, selectedVoice);

    if (localResult.success) {
      return {
        success: true,
        voice: selectedVoice,
        englishAudio: language === 'English' ? localResult.audioUrl : null,
        localAudio: localResult.audioUrl,
        isDataUrl: Boolean(localResult.isDataUrl),
        transcriptOnly: false
      };
    }

    console.warn('YarnGPT failed, falling back to browser speech:', localResult.error);
  }

  return {
    success: true,
    voice: null,
    englishAudio: null,
    localAudio: null,
    isDataUrl: false,
    transcriptOnly: true,
    message: 'Audio will be synthesized via browser or played as transcript'
  };
};

export {
  getAvailableVoices,
  generateSpeechWithYarnGPT,
  generateSpeechWithBrowserAPI,
  generateSpeechWithFallbacks
};
