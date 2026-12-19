import fetch from 'node-fetch';

const OPENROUTER_MODEL = 'mistralai/mistral-7b-instruct:free';

const getOpenRouterApiKey = () => process.env.OPENROUTER_API_KEY;

/**
 * Strip markdown code fences (e.g. ```json ... ```) and parse JSON safely
 */
const parseAdviceJson = (content) => {
  if (!content || typeof content !== 'string') return null;
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.english === 'string' && typeof parsed.local === 'string') {
      return parsed;
    }
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        if (parsed && typeof parsed.english === 'string' && typeof parsed.local === 'string') {
          return parsed;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
};

/**
 * Convert raw Open-Meteo metrics into plain-language conditions for the advisor
 * so the AI explains what the weather means for farming instead of reciting numbers.
 */
const summarizeConditions = (weatherData) => {
  const current = weatherData?.current || {};
  const rainChanceArr = weatherData?.daily?.precipitation_probability_max;
  const rainChance = Array.isArray(rainChanceArr) ? rainChanceArr[0] : undefined;

  const temp = current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const rain = current.precipitation ?? 0;
  const wind = current.wind_speed_10m ?? 0;

  const isHot = typeof temp === 'number' && temp >= 33;
  const isWarm = typeof temp === 'number' && temp >= 25 && temp < 33;
  const isCool = typeof temp === 'number' && temp < 25;
  const isRaining = rain > 0;
  const rainLikely = isRaining || (typeof rainChance === 'number' && rainChance >= 50);
  const isHumid = typeof humidity === 'number' && humidity >= 75;
  const isDryAir = typeof humidity === 'number' && humidity <= 40;
  const isWindy = wind >= 20;

  const notes = [];
  if (isRaining) notes.push('it is currently raining');
  else if (rainLikely) notes.push('rain is likely soon');
  else notes.push('conditions look mostly dry for now');

  if (isHot) notes.push('the weather feels quite hot');
  else if (isWarm) notes.push('it is comfortably warm');
  else if (isCool) notes.push('temperatures feel cool');

  if (isHumid) notes.push('the air is damp and humid');
  else if (isDryAir) notes.push('the air is quite dry');

  if (isWindy) notes.push('there is noticeable wind');

  return {
    temp,
    humidity,
    rain,
    wind,
    rainChance,
    isHot,
    isRaining,
    rainLikely,
    isHumid,
    isDryAir,
    isWindy,
    plainSummary: notes.join(', ') || 'weather conditions appear moderate'
  };
};

/**
 * Localized welcome message for onboarding calls
 */
const getLocalizedWelcomeMessage = (language, farmerName, farmerLGA) => {
  const name = farmerName || 'Farmer';
  const lgaPart = farmerLGA ? ` (${farmerLGA})` : '';
  const messages = {
    Yoruba: `Bawo ni ${name}${lgaPart}, emi ni Wazobia AI. Mo wà níhìn-ín láti bá ọ sọ̀rọ̀ kí n sì fún ọ ní ìmọ̀ràn lórí oko rẹ.`,
    Hausa: `Sannu ${name}${lgaPart}, ni ne Wazobia AI. Ina nan don ba ku shawara mai amfani game da aikin gonarku.`,
    English: `Hello ${name}${lgaPart}, I am Wazobia AI. I am here to share practical farming advice whenever you need it.`
  };
  return messages[language] || messages.English;
};

/**
 * Localized weather/alert fallback messages (advisory tone, no raw numbers, pure language)
 */
const getLocalizedWeatherFallback = (language, type, cond, cropsList, farmerLGA) => {
  const location = farmerLGA || 'your area';
  const cropsText = cropsList || 'your crops';

  if (type === 'emergency_alert') {
    if (cond.rainLikely || cond.isWindy) {
      const english = `The weather around ${location} looks unsettled with likely rain or strong wind. You may consider checking drainage around your ${cropsText} and moving any freshly harvested produce under cover. The final choice is always yours.`;
      return {
        english,
        local: {
          Yoruba: `Ojú-ọjọ́ ní ${location} ń yí padà, òjò tàbí atẹ́gùn líle lè dé. O lè ṣàyẹ̀wò ibi ìṣàn omi ní oko ${cropsText} rẹ kí o sì kó èso tí o ti kórè sí abẹ́ òrùlé.`,
          Hausa: `Yanayin ${location} yana nuna yiwuwar ruwan sama ko iska mai ƙarfi. Kuna iya duba hanyoyin ruwa a gonar ${cropsText} naku kuma ku kare amfanin da aka girbe.`,
          English: english
        }[language] || english
      };
    }

    const english = `The coming spell around ${location} looks hot and dry. You might consider mulching around your ${cropsText} to help the soil keep moisture, or watering gently in the cooler hours if needed.`;
    return {
      english,
      local: {
        Yoruba: `Ojú-ọjọ́ ní ${location} máa gbẹ, ooru sì lè pọ̀. O lè fi ewé tàbí koríko bo ilẹ̀ ${cropsText} rẹ kí omi má baà gbẹ tán kí o sì máa bójútó wọn ní òwúrọ̀.`,
        Hausa: `Yanayin ${location} yana da zafi da bushewa. Kuna iya rufe ƙasa a gindin ${cropsText} naku don riƙe danshi ko ku kula da su da safe.`,
        English: english
      }[language] || english
    };
  }

  // Weekly briefing: explain conditions + suggest options (including planting ideas) without commanding
  if (cond.rainLikely) {
    const english = `Rain looks likely around ${location}, which usually helps crops establish well. Depending on your soil, you may consider sowing fast-growing crops like maize or cowpea, and keeping an eye on drainage for your ${cropsText}.`;
    return {
      english,
      local: {
        Yoruba: `Ó jọ pé òjò máa rọ̀ ní ${location}, èyí sì máa ń ran ọ̀gbìn lọ́wọ́ láti hù dáadáa. Bí ilẹ̀ rẹ bá ṣe rí, o lè ronú láti gbin àgbàdo tàbí ẹ̀wà, kí o sì ṣàyẹ̀wò bí omi ṣe ń ṣàn ní oko ${cropsText} rẹ.`,
        Hausa: `Da alama ana iya samun ruwan sama a ${location}, wanda ke taimaka wa shuka ta yi kyau. Dangane da ƙasarku, kuna iya la'akari da shuka masara ko wake, sannan ku kula da magudanar ruwa don ${cropsText} naku.`,
        English: english
      }[language] || english
    };
  }

  const english = `Conditions around ${location} look mostly dry for now. If your soil is still holding some moisture, hardy options like cassava or millet often handle drier spells well. You might also consider watering your ${cropsText} during cooler morning or evening hours.`;
  return {
    english,
    local: {
      Yoruba: `Ojú-ọjọ́ ní ${location} jọ pé ó máa gbẹ díẹ̀ báyìí. Tí ilẹ̀ bá ṣì rọ̀ díẹ̀, àwọn ọ̀gbìn alágbára bíi gbágúdá tàbí jéró máa ń fara da ìgbà tí òjò bá kéré. O tún lè ronú láti bójútó ${cropsText} rẹ ní òwúrọ̀ tàbí ìrọ̀lẹ́.`,
      Hausa: `Yanayin ${location} ya ɗan bushe a yanzu. Idan akwai danshi kaɗan a ƙasa, amfani mai juriya kamar rogo ko gero yakan yi kyau. Kuna iya duba yadda za ku kula da ${cropsText} naku da safe ko da yamma.`,
      English: english
    }[language] || english
  };
};

/**
 * Localized advisory fallback for on-demand questions (no raw numbers, pure language)
 */
const getOnDemandFallback = (language, questionText, cond, cropsList) => {
  const q = (questionText || '').toLowerCase();

  let english;
  let localByLang;

  if (q.includes('plant') || q.includes('sow') || q.includes('grow')) {
    if (cond.rainLikely) {
      english = `With rain looking likely, the soil may soften well for new planting. You could consider options like maize, rice in low wet spots, or cowpea depending on your land and seed supply. What works best depends on your soil.`;
      localByLang = {
        Yoruba: `Nítorí ó jọ pé òjò máa rọ̀, ilẹ̀ lè rọ̀ dáadáa fún gbígbin. O lè ronú láti gbin àgbàdo, ìrẹsì níbi tí omi bá dúró, tàbí ẹ̀wà gẹ́gẹ́ bí ilẹ̀ àti irúgbìn rẹ.`,
        Hausa: `Ganin cewa ana iya samun ruwan sama, ƙasa na iya yin taushi don shuka. Kuna iya la'akari da masara, shinkafa a wurare masu danshi, ko wake dangane da ƙasarku.`,
        English: english
      };
    } else {
      english = `Since the weather looks mostly dry right now, crops that tolerate less water—like cassava, millet, or sorghum—may be safer options to consider unless you have irrigation ready. You know your field best, so weigh your water access first.`;
      localByLang = {
        Yoruba: `Nítorí ojú-ọjọ́ jọ pé ó gbẹ báyìí, àwọn ọ̀gbìn tí kì í nílò omi púpọ̀ bíi gbágúdá tàbí jéró lè dára láti ronú lé lórí, àyàfi tí o bá ní omi ìfọ́ko.`,
        Hausa: `Saboda yanayin ya ɗan bushe a yanzu, amfani da ba ya buƙatar ruwa sosai kamar rogo ko gero na iya zama zaɓi mai kyau sai dai idan kuna da ban ruwa.`,
        English: english
      };
    }
  } else if (q.includes('irrigat') || q.includes('water')) {
    if (cond.rainLikely) {
      english = `Because rain looks likely soon, you might consider waiting briefly before watering your ${cropsList} so you save effort and avoid soaking the roots. Checking the topsoil first can help you decide.`;
      localByLang = {
        Yoruba: `Nítorí ó jọ pé òjò lè rọ̀ láìpẹ́, o lè ronú láti dúró díẹ̀ kí o tó bu omi sí ${cropsTextOrDefault(cropsList)} rẹ. Ṣíṣàyẹ̀wò ilẹ̀ lè ràn ọ́ lọ́wọ́ láti pinnu.`,
        Hausa: `Saboda ana iya samun ruwan sama ba da jimawa ba, kuna iya ɗan jira kafin ku yi ban ruwa ga ${cropsTextOrDefault(cropsList)} naku. Duba danshin ƙasa zai taimaka muku yanke shawara.`,
        English: english
      };
    } else {
      english = `The weather looks dry for now, so gently checking the soil around your ${cropsList} may help. If the earth feels dry beneath the surface, light watering in the cool morning or evening could support them well.`;
      localByLang = {
        Yoruba: `Ojú-ọjọ́ jọ pé ó gbẹ báyìí, nítorí náà ṣàyẹ̀wò ilẹ̀ oko ${cropsList} rẹ. Tí ilẹ̀ bá gbẹ, o lè ronú láti bu omi ní òwúrọ̀ tàbí ìrọ̀lẹ́.`,
        Hausa: `Yanayin ya bushe a yanzu, don haka duba ƙasa a gindin ${cropsList} naku. Idan ta bushe, ban ruwa da safe ko da yamma na iya taimaka musu.`,
        English: english
      };
    }
  } else if (q.includes('dry')) {
    if (cond.isHumid || cond.rainLikely) {
      english = `The air feels damp and rain may be close, which can slow down drying and encourage mold. You might consider keeping your ${cropsList} on raised surfaces under shelter or waiting for a brighter breeze.`;
      localByLang = {
        Yoruba: `Afẹ́fẹ́ rọ̀, òjò sì lè súnmọ́, èyí sì lè jẹ́ kí gbígbe pẹ́. O lè ronú láti gbé ${cropsList} rẹ sórí pẹpẹ ní abẹ́ òrùlé tàbí dúró dè ọjọ́ tó bá gbẹ dáadáa.`,
        Hausa: `Iska tana da danshi kuma ruwa na iya matsowa, wanda ke jinkirta bushewa. Kuna iya ajiye ${cropsList} naku a kan tudu a inuwa ko ku jira ranar da yanayin ya bushe.`,
        English: english
      };
    } else {
      english = `With dry air and little sign of rain, conditions look friendly for drying your ${cropsList}. Spreading them thinly where air moves freely can help them dry evenly.`;
      localByLang = {
        Yoruba: `Afẹ́fẹ́ gbẹ, òjò kò sì jọ pé ó ń bọ̀, èyí dára láti sá ${cropsList} rẹ. O lè tẹ́ wọn pẹlẹbẹ níbi tí atẹ́gùn ti ń fẹ́.`,
        Hausa: `Iska ta bushe kuma babu alamar ruwa, yanayin ya dace da shanya ${cropsList} naku. Baza su a inda iska ke shiga zai taimaka su bushe da kyau.`,
        English: english
      };
    }
  } else if (q.includes('harvest')) {
    if (cond.rainLikely) {
      english = `Because rain may arrive soon, you might consider gathering mature ${cropsList} during a dry break so they stay clean and store well.`;
      localByLang = {
        Yoruba: `Nítorí òjò lè dé láìpẹ́, o lè ronú láti kórè ${cropsList} tí ó ti gbó nígbà tí òjò kò bá tíì bẹ̀rẹ̀ kí ó má baà bàjẹ́.`,
        Hausa: `Saboda ruwa na iya zuwa ba da jimawa ba, kuna iya girbe ${cropsList} da suka nuna lokacin da babu ruwa don su zauna lafiya.`,
        English: english
      };
    } else {
      english = `Dry conditions usually make harvesting smoother and help crops store longer. Working during the cooler morning hours can help keep your ${cropsList} fresh and reduce fatigue.`;
      localByLang = {
        Yoruba: `Ojú-ọjọ́ gbígbẹ máa ń jẹ́ kí ìkórè rọrùn. O lè ronú láti ṣiṣẹ́ ní òwúrọ̀ nígbà tí ilẹ̀ bá tutù kí ${cropsList} rẹ má baà rẹ̀.`,
        Hausa: `Busasshen yanayi yana sauƙaƙa girbi kuma yana taimaka wa ajiya. Kuna iya yin aiki da safe lokacin da sanyi yake.`,
        English: english
      };
    }
  } else if (q.includes('pest') || q.includes('insect')) {
    english = `In warm or damp spells, insects often hide beneath leaves. You might consider checking a few plants across your ${cropsList} early in the morning so you notice any trouble before it spreads.`;
    localByLang = {
      Yoruba: `Nígbà tí ojú-ọjọ́ bá rọ̀ tàbí gbóná, kòkòrò máa ń farapamọ́ sí abẹ́ ewé. O lè ṣàyẹ̀wò díẹ̀ lára ${cropsList} rẹ ní òwúrọ̀ kí o tó rí i bóyá wọ́n wà níbẹ̀.`,
      Hausa: `Lokacin zafi ko danshi, kwari sukan ɓuya a ƙarƙashin ganye. Kuna iya duba wasu tsirrai a ${cropsList} naku da safe don ganin ko akwai matsala.`,
      English: english
    };
  } else {
    english = `Right now ${cond.plainSummary}. Depending on your field and the stage of your ${cropsList}, you might consider checking soil moisture and planning ahead for either watering or light weeding. Feel free to ask about planting, drying, or pests.`;
    localByLang = {
      Yoruba: `Gẹ́gẹ́ bí ojú-ọjọ́ ṣe rí báyìí, o lè ronú láti ṣàyẹ̀wò bí ilẹ̀ ${cropsList} rẹ ṣe rọ̀ kí o sì ṣètò ìbójútó tó bá ọ lọ́rùn. O lè béèrè nípa gbígbin, sísá, tàbí kòkòrò.`,
      Hausa: `Bisa ga yadda yanayin yake a yanzu, kuna iya duba danshin ƙasar ${cropsList} naku kuma ku tsara kula da gona yadda ya fi dacewa da ku. Kuna iya tambaya game da shuka, shanya, ko kwari.`,
      English: english
    };
  }

  return {
    english,
    local: localByLang[language] || english
  };
};

const cropsTextOrDefault = (cropsList) => cropsList || 'your crops';

/**
 * Call OpenRouter LLM for bilingual farming advice
 */
const requestOpenRouterAdvice = async (prompt, maxTokens) => {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) return null;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: maxTokens
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  const parsed = parseAdviceJson(content);
  if (parsed) {
    return parsed;
  }

  if (content) {
    return { english: content.trim(), local: content.trim() };
  }
  return null;
};

/**
 * Generate advisory, weather-informed farming guidance using OpenRouter LLM
 * with pure-language fallbacks.
 */
const generateAdvice = async (weatherData, crops = [], type, language = 'Yoruba', questionText = null, farmerName = null, farmerLGA = null) => {
  const cond = summarizeConditions(weatherData);
  const cropsList = Array.isArray(crops) && crops.length > 0 ? crops.join(', ') : 'your crops';

  const systemGuidelines = `Important advisory style rules:
- You are a respectful, knowledgeable agricultural advisor—NOT a weather reporter and NOT a boss.
- Interpret the weather data silently and explain in plain, everyday farming language what those conditions mean for the farmer's field.
- Do NOT read out raw weather numbers (no °C, %, mm, or m/s) unless the farmer specifically asked for exact numbers.
- Suggest practical options (including suitable crops to consider planting when relevant), but NEVER command or decide for the farmer—use gentle advisory phrasing like "you may consider", "it might help to", "depending on your soil".
- Keep it warm, brief, and clear for a voice call (2–3 short sentences).`;

  const languageInstruction = language === 'English'
    ? `Provide the advisory response strictly in clear, natural English. Put the exact same English text in both "english" and "local".

Return ONLY valid JSON:
{
  "english": "English advisory response here",
  "local": "Same English advisory response here"
}`
    : `Provide two parts:
1. "english": Written STRICTLY in English only.
2. "local": Written STRICTLY in natural ${language} only. Do NOT mix English words or sentences into "local" (except crop names if needed).

Return ONLY valid JSON:
{
  "english": "English advisory response here",
  "local": "Pure ${language} advisory response here"
}`;

  let englishAdvice;
  let localAdvice;

  if (type === 'on_demand' && questionText) {
    try {
      const prompt = `You are Wazobia AI, a voice-based agricultural advisor for smallholder farmers in Kwara State, Nigeria.
${systemGuidelines}

Farmer: ${farmerName || 'Farmer'} in ${farmerLGA || 'Kwara State'}
Current crops: ${cropsList}
Internal weather context (do NOT recite numbers): ${cond.plainSummary}
Farmer's question: "${questionText}"

${languageInstruction}`;
      const result = await requestOpenRouterAdvice(prompt, 320);
      if (result) {
        englishAdvice = result.english;
        localAdvice = result.local;
      }
    } catch (error) {
      console.warn('OpenRouter failed:', error.message);
    }

    if (!englishAdvice) {
      const fallback = getOnDemandFallback(language, questionText, cond, cropsList);
      englishAdvice = fallback.english;
      localAdvice = fallback.local;
    }
  } else {
    try {
      const prompt = `You are Wazobia AI, a voice-based agricultural advisor for smallholder farmers in Kwara State, Nigeria.
${systemGuidelines}

Generate a concise ${type} advisory call for:
Farmer: ${farmerName || 'Farmer'} in ${farmerLGA || 'Kwara State'}
Current crops: ${cropsList}
Internal weather context (do NOT recite numbers): ${cond.plainSummary}

Explain what the current conditions mean for farming, share practical options for their crops or what could be good to consider planting next, and remind them the decision is theirs.

${languageInstruction}`;
      const result = await requestOpenRouterAdvice(prompt, 260);
      if (result) {
        englishAdvice = result.english;
        localAdvice = result.local;
      }
    } catch (error) {
      console.warn('OpenRouter failed:', error.message);
    }

    if (!englishAdvice) {
      if (type === 'onboarding') {
        englishAdvice = `Hello ${farmerName || 'Farmer'}, I am Wazobia AI. I am here to share practical farming advice whenever you need it.`;
        localAdvice = getLocalizedWelcomeMessage(language, farmerName, farmerLGA);
      } else {
        const fallback = getLocalizedWeatherFallback(language, type, cond, cropsList, farmerLGA);
        englishAdvice = fallback.english;
        localAdvice = fallback.local;
      }
    }
  }

  return {
    english: englishAdvice,
    local: localAdvice,
    audioUrl: null
  };
};

export { generateAdvice };
