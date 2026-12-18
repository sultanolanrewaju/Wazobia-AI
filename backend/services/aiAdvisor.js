import fetch from 'node-fetch';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = 'mistralai/mistral-7b-instruct:free';

const generateAdvice = (weatherData, crops, type, language, questionText = null) => {
  // Mock advice generation based on weather and crops
  // In a real implementation, this would use a more sophisticated AI model
  
  const currentWeather = weatherData.current;
  const adviceTemplates = {
    Yoruba: {
      onboarding: {
        english: "Thank you for registering. I see you're growing {crops} in {lga}. I'll send you weather updates and farming tips.",
        local: "O ṣeun fun idibọ. Mo ri pe o nṣiṣẹ {crops} ni {lga}. Emi yoo fi ranṣẹ iṣilọ oju ojoo ati iwe ipilẹṣẹ."
      },
      weekly_briefing: {
        english: "Good morning! Today's weather shows temperature of {temp}°C with {humidity}% humidity. Perfect conditions for {crops}.",
        local: "Ẹ káàrọ! Oju ojoo lọdun fihan idi ti {temp}°C pelu idunnu {humidity}%. Awọn ipo ti peye fun {crops}."
      },
      emergency_alert: {
        english: "Warning! Heavy rain ({precipitation}mm) forecasted today. Protect your {crops} by harvesting early.",
        local: "Ikilo! Omi pupu ({precipitation}mm) ti yoo waye ni ojo yii. Ṣe atunbi {crops} rẹ nipa yiya ni akoko."
      },
      on_demand: {
        english: "Based on current weather, {answer}",
        local: "Ni ibasepo si oju ojoo lọdun, {answer}"
      }
    },
    Hausa: {
      onboarding: {
        english: "Thank you for registering. I see you're growing {crops} in {lga}. I'll send you weather updates and farming tips.",
        local: "Godiya da yin rigaya. Na ga cikin kana shuka {crops} a {lga}. Zan tura maka sabuwar yanayi da shawarwari masu alama."
      },
      weekly_briefing: {
        english: "Good morning! Today's weather shows temperature of {temp}°C with {humidity}% humidity. Perfect for {crops}.",
        local: "Ina kwana! Yanayin yau yana nuna matsayi na {temp}°C tare da idunnu na {humidity}%. Yanayin daidai ne don {crops}."
      },
      emergency_alert: {
        english: "Warning! Heavy rain ({precipitation}mm) forecasted today. Protect your {crops} by harvesting early.",
        local: "Gargaɗi! Ruwan yawa ({precipitation}mm) an ƙiyasta a yau. Kare {crops} naka ta hanyar cirewa a wuce."
      },
      on_demand: {
        english: "Based on current weather, {answer}",
        local: "Dangane da yanayin yanzu, {answer}"
      }
    },
    Nupe: {
      onboarding: {
        english: "Thank you for registering. I see you're growing {crops} in {lga}. I'll send you weather updates and farming tips.",
        local: "Ziemo na manomi tene. Moneka naka shi {crops} a {lga}. Mbi tura yo manomi yanayi mi za aku na tip masu alama."
      },
      weekly_briefing: {
        english: "Good morning! Today's weather shows temperature of {temp}°C with {humidity}% humidity. Perfect for {crops}.",
        local: "Ego oyi! Yanayi tene fihan idi na {temp}°C ma idunnu {humidity}%. Yanayi zizi don {crops}."
      },
      emergency_alert: {
        english: "Warning! Heavy rain ({precipitation}mm) forecasted today. Protect your {crops} by harvesting early.",
        local: "Ikile! Omi pupu ({precipitation}mm) an kargbe tene a yau. Jibi {crops} wena ma ciyawa ko kuma filayen."
      },
      on_demand: {
        english: "Based on current weather, {answer}",
        local: "Dangane da yanayi tene, {answer}"
      }
    }
  };

  // Default templates if language not found
  const templates = adviceTemplates[language] || adviceTemplates.Yoruba;

  let englishAdvice, localAdvice;

  if (type === 'on_demand' && questionText) {
    // For on-demand questions, generate context-specific advice
    const sampleAnswers = {
      "should i irrigate today": `With ${currentWeather.precipitation}mm of rain today, irrigation may not be necessary.`,
      "is it safe to dry my maize": `With humidity at ${currentWeather.relative_humidity_2m}%, ensure good air circulation when drying maize.`,
      "when should i plant": `Current soil temperature of ${currentWeather.temperature_2m}°C is suitable for planting.`
    };

    let answer = "I recommend monitoring weather conditions closely.";
    for (const [question, response] of Object.entries(sampleAnswers)) {
      if (questionText.toLowerCase().includes(question.split(" ")[0])) {
        answer = response;
        break;
      }
    }

    englishAdvice = templates.on_demand.english.replace("{answer}", answer);
    localAdvice = templates.on_demand.local.replace("{answer}", answer);
  } else {
    // For other types of alerts
    const cropsList = crops.join(", ");
    
    englishAdvice = templates[type]?.english || "Weather update for your farm.";
    localAdvice = templates[type]?.local || "Sabuwar yanayi don filin naka.";
    
    // Replace placeholders
    englishAdvice = englishAdvice
      .replace("{crops}", cropsList)
      .replace("{temp}", currentWeather.temperature_2m)
      .replace("{humidity}", currentWeather.relative_humidity_2m)
      .replace("{precipitation}", currentWeather.precipitation);
      
    localAdvice = localAdvice
      .replace("{crops}", cropsList)
      .replace("{temp}", currentWeather.temperature_2m)
      .replace("{humidity}", currentWeather.relative_humidity_2m)
      .replace("{precipitation}", currentWeather.precipitation);
  }

  return {
    english: englishAdvice,
    local: localAdvice,
    audioUrl: null // Will be generated dynamically via YarnGPT or browser synthesis
  };
};

export { generateAdvice };