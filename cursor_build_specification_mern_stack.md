# Project Specification: Wazobia AI (MERN Stack Hackathon Prototype)

## 1. Project Overview
Build **Wazobia AI**, a full-stack **MERN** web application (MongoDB, Express.js, React, Node.js) that simulates an offline-first, voice-powered agricultural advisory platform for smallholder farmers in **Kwara State, Nigeria**.

The application replaces expensive telecom APIs with a **browser-based feature-phone simulator** paired with a **real MongoDB backend**, live **Open-Meteo weather data**, and **two-way AI voice calls** (using YarnGPT `.mp3` audio with a Web Speech API fallback).

---

## 2. Exact User Flow (CRITICAL — Follow This Order)

### Flow 1: Onboarding & Farmer Record Creation
1. **Dial USSD:** On the simulated feature phone, the user dials **`*333*45#`** and presses Call/Send.
2. **Welcome Screen:** The phone LCD screen displays:
   > `Welcome to WAZOBIA AI`
   > `1. Register`
3. **Collect Name:** User enters their **Farmer Name** (e.g., `Baba Musa`).
4. **Collect Farm Location:** User selects/enters their **Farm Location (Kwara LGA)** (e.g., `1. Ilorin East`, `2. Offa`, `3. Lafiagi`).
   *(Optionally allow selecting preferred language: `1. Yoruba`, `2. Hausa`, `3. Nupe`—or default to Yoruba with an option to change.)*
5. **AI Calls the Farmer Immediately:** Right after submitting location, the USSD session closes and the simulated phone automatically switches to an **Incoming Call: Wazobia AI** ringing screen.
6. **Confirm Info & Ask for Crops:** When the user clicks **Answer**, the AI greets them by name, confirms their farm location, and asks: *"What crops are you growing on your farm?"*
7. **Farmer Responds With Crops:** User speaks their crops (via Web Speech API mic button) **or** uses quick-select/text fallback for demo reliability (e.g., `Maize, Cassava`).
8. **Create Farmer Object & Save to MongoDB:** The React frontend sends `POST /api/farmers` to the Express backend, creating the complete Farmer document in MongoDB. The **Live Farmer Records Dashboard** immediately displays the new farmer row.

### Flow 2: AI → Farmer (Outbound Proactive / Emergency Call)
* From the top bar or from any row in the **Farmer Records Dashboard**, click **Call Farmer / Send Alert**.
* Express fetches live weather from **Open-Meteo** for that farmer's LGA coordinates and generates tailored agricultural advice based on their exact crops.
* The simulated phone rings (`Incoming Call: Wazobia AI`), plays the audio alert (YarnGPT `.mp3` or browser TTS fallback), displays the dual-language transcript (Local Language + English), and logs the alert in MongoDB.

### Flow 3: Farmer → AI (Inbound On-Demand Call)
* Any registered farmer can click **Call Wazobia AI** on the simulated feature phone.
* The user speaks or picks a farming question (e.g., *"Should I irrigate today?"*, *"Is it safe to dry my maize this week?"*).
* The Express backend looks up the farmer's record (crops + LGA), fetches live Open-Meteo weather, generates a concise response, plays it back on the phone screen, and logs the interaction in MongoDB.

---

## 3. MERN Stack Architecture & Folder Structure

```text
wazobia-ai/
├── backend/
│   ├── server.js               # Express entry point, CORS, MongoDB connection
│   ├── models/
│   │   ├── Farmer.js           # Mongoose schema for farmer records
│   │   └── CallLog.js          # Mongoose schema for inbound/outbound AI calls
│   ├── routes/
│   │   ├── farmers.js          # CRUD endpoints for farmers
│   │   └── calls.js            # Endpoints for AI->Farmer & Farmer->AI calls + weather
│   ├── services/
│   │   ├── weatherService.js   # Open-Meteo API integration
│   │   └── aiAdvisor.js        # Rule/LLM-based farming advice generator
│   ├── seed.js                 # Optional script to seed 2 demo Kwara farmers
│   ├── .env.example            # PORT, MONGO_URI, YARNGPT_API_KEY (optional)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── PhoneSimulator.jsx   # Nokia-style phone with *333*45# dialer, USSD & call UI
    │   │   ├── AIBrainPanel.jsx     # Live weather card, waveform, dual-language transcript
    │   │   └── FarmerDashboard.jsx  # Live KPI cards & table of MongoDB farmer records
    │   ├── services/
    │   │   └── api.js               # Axios/fetch wrapper to Express backend
    │   ├── App.jsx                  # Main single-page split layout
    │   └── main.jsx
    ├── public/
    │   └── audio/                   # Optional pre-generated YarnGPT .mp3 backup clips
    └── package.json
```

---

## 4. MongoDB Mongoose Schemas

### `Farmer` (`backend/models/Farmer.js`)
```javascript
{
  name: { type: String, required: true },
  phone: { type: String, default: () => '+23480' + Math.floor(10000000 + Math.random() * 90000000) },
  language: { type: String, enum: ['Yoruba', 'Hausa', 'Nupe'], default: 'Yoruba' },
  lga: { type: String, required: true }, // "Ilorin East", "Offa", "Lafiagi"
  coordinates: {
    lat: { type: Number, required: true },
    lon: { type: Number, required: true }
  },
  crops: [{ type: String }], // e.g. ["Maize", "Cassava"]
  lastWeatherSummary: { type: String, default: 'Pending check' },
  lastAlertStatus: { type: String, default: 'Registered' },
  createdAt: { type: Date, default: Date.now }
}
```

### `CallLog` (`backend/models/CallLog.js`)
```javascript
{
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  direction: { type: String, enum: ['AI_TO_FARMER', 'FARMER_TO_AI'], required: true },
  type: { type: String, enum: ['onboarding', 'weekly_briefing', 'emergency_alert', 'on_demand'], required: true },
  questionText: { type: String },
  adviceEn: { type: String, required: true },
  transcriptLocal: { type: String, required: true },
  audioUrl: { type: String },
  createdAt: { type: Date, default: Date.now }
}
```

---

## 5. Backend API Endpoints

* `GET /api/farmers` — Return all registered farmers (sorted newest first).
* `POST /api/farmers` — Create a new farmer object in MongoDB after the onboarding confirmation call captures their crops.
* `POST /api/calls/outbound` — Trigger an **AI → Farmer** call (`{ farmerId, type }`). Fetches live Open-Meteo weather for the farmer's LGA, builds crop-specific advice, saves a `CallLog`, updates the farmer's `lastWeatherSummary` and `lastAlertStatus`, and returns the call payload.
* `POST /api/calls/inbound` — Handle a **Farmer → AI** call (`{ farmerId, questionText }`). Looks up the farmer's crops & LGA, fetches live weather, generates an answer, saves a `CallLog`, and returns the call payload.
* `GET /api/weather/:lga` — Fetch live Open-Meteo forecast for `Ilorin East` (`8.5000, 4.5500`), `Offa` (`8.1491, 4.7207`), or `Lafiagi` (`8.8530, 5.4167`).

**Open-Meteo URL (no API key required):**
```text
https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&daily=precipitation_probability_max&timezone=Africa%2FLagos
```

---

## 6. UI / Visual Design Guidelines

* **Single-Page Split Layout:**
  * **Top Bar:** Title (`Wazobia AI — Offline Farming Assistant`) + quick demo buttons (`Reset Phone / Dial *333*45#`, `Call Farmer`, `Simulate Storm Alert`).
  * **Top-Left (35%):** Retro Nokia-style feature phone with clickable keypad (`0-9`, `*`, `#`, `Call`, `End`), monochrome green LCD screen (`#9ea792` bg / `#1a2e1a` text), USSD input, ringing animation, and mic/text crop input.
  * **Top-Right (65%):** **Live AI Brain & Call Panel** showing live Open-Meteo weather metrics, audio player (with `window.speechSynthesis` fallback if `/audio/*.mp3` is missing), and side-by-side **Local Language** + **English** transcripts.
  * **Bottom (100%):** **Live Farmer Records Dashboard** with 3 KPI cards (`Total Farmers`, `Active Languages`, `Calls / Alerts Logged`) and the live MongoDB table with a `Call Farmer` button on each row.
* **Color Palette:** Emerald/forest green (`#065f46`), warm amber for weather alerts (`#d97706`), clean slate background (`#f8fafc`).

---

## 7. First Task for Cursor
1. Scaffold both `backend/` (Express + Mongoose + Open-Meteo service) and `frontend/` (Vite + React + Tailwind CSS).
2. Implement the exact `*333*45#` USSD → immediate AI confirmation call → crop capture → `POST /api/farmers` creation flow.
3. Implement both **AI → Farmer** outbound alerts and **Farmer → AI** inbound calls connected to the live MongoDB dashboard.
4. Ensure the app degrades gracefully if YarnGPT audio files aren't present (use browser speech synthesis) and provide clear setup commands in a root `README.md`.