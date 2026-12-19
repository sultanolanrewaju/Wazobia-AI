# Wazobia AI 🌾📞

**Offline, voice-powered agricultural advisory for Kwara State farmers.**

Wazobia AI bridges the literacy and connectivity gap by delivering localized, weather-aware farming advice in **Yoruba, Hausa, and English** through simulated **USSD registration** and **automated AI voice calls**—no smartphone or internet required for the end user.

*Built for Kwara AI Summit 2.0 Hackathon (Ilorin Innovation Hub, December 2026).*

**Live Demo:**  https://wazobiaai.netlify.app/ 


**BAckend Link:** https://wazobia-ai-07fe.onrender.com
---

## 🎯 The Problem
Many smallholder farmers in Kwara State face three major barriers to modern agricultural tools:
1. **Unpredicted Climate Change:** Not getting exact information about the weather or the climate.
2. **Lack of proper formation guidance:** most farmers lack formal education,And this causes crops wastage due to proper knowledge about crops. .
3. **Lack of Farming advisory:** Most farmers lack proper farming  advisory.

## 💡 The Solution
Wazobia AI is designed around these prolems **It provides solutions the exact problems listed above**:
* Farmers register once via a quick USSD code (`*333*45#`)—providing only their **Name**, **Language**, and **LGA**.
* Instead of forcing them to type, the AI **immediately calls back** in their native language to confirm their details and ask what crops they grow.
* Powered by real-time weather data, the system sends **weekly briefings**, **emergency weather alerts**, and answers **on-demand questions**.
* The Ai also provide farming advise and it's also there to listen to the farmers when they need farming advise.

---

## ✨ Core Features (3-Part MVP)

1. **User → AI (USSD Registration & On-Demand Help)**
   * Browser-based feature-phone simulator allowing farmers to dial `*333*45#`, pick a preferred language (`Yoruba`, `Hausa`, `English`), and select their Kwara LGA (`Ilorin East`, `Offa`, `Lafiagi`).
   * On-demand voice/query input for crop-specific questions.
   <span color="red">Note:</span> In production real phone would be used which would be also conncted to a telecommunication Network.

2. **AI → User (Confirmation Call, Weekly Briefings & Emergency Alerts)**
   * **Instant Onboarding Call:** Confirms farmer details and captures multi-crop (intercropping) profiles naturally via voice.
   * **Proactive Alerts:** One-click simulation for **Storm / Harmattan Heatwave Alerts** and weekly check-ins, complete with **YarnGPT** audio playback and dual-language transcripts (local language + English for judges).

3. **Live Farmer Records Dashboard**
   * Real-time admin table tracking registered farmers, languages, locations, crops, last weather checks, and alert statuses.
   * Designed to give NGOs and the Kwara Ministry of Agriculture structured visibility into local food production and targeted alert delivery.

4. **Support Any Local Language**
   * Language is not a barrier Wazobia AI speaks and contact the farmer based on their language.
---

## 🛠️ Tech Stack
* **Frontend Simulator:** Single-page web app (Feature-Phone UI + Live AI Brain Panel + Admin Dashboard).
* **Backend:** Node.js with Express, MongoDB with Mongoose
* **Weather Data:** [Open-Meteo API](https://open-meteo.com/) (real-time temperature, humidity, wind, and rainfall forecasts using LGA coordinates—no API key required).
* **Speech Synthesis:** Browser Web Speech API fallback for offline demos.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd wazobia-ai
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env to add your MongoDB connection string and optional API keys
   ```

3. **Setup Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will start on http://localhost:5000

2. **Start the Frontend Development Server:**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will start on http://localhost:5173

### Environment Variables

Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
YARN_GPT_APIKEY=your_yarngpt_api_key_here
```

---

## 📂 Project Structure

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

## 👥 Team
* **Frontend/UI:** Sultan Olanrewaju
* **Backend/API:**Sultan Olanrewaju
* **ML/NLP:** [Your Name]

## AI Tools Used in Development
* **Qwen-coder:** Used for development.
* **Google Gemini:** Used for making research and checking progress.
---

## 📄 License
This project is licensed under the MIT License.
