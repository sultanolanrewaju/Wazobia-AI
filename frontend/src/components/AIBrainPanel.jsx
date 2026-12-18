import React, { useState, useEffect } from 'react';
import './AIBrainPanel.css';

const AIBrainPanel = ({ activeView, selectedFarmer }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [localTranscript, setLocalTranscript] = useState('');
  const [englishTranscript, setEnglishTranscript] = useState('');

  // Mock weather data
  useEffect(() => {
    const mockWeatherData = {
      current: {
        temperature_2m: 32,
        relative_humidity_2m: 65,
        wind_speed_10m: 3.5,
        precipitation: 0
      },
      daily: {
        precipitation_probability_max: 10
      }
    };
    
    setWeatherData(mockWeatherData);
  }, []);

  // Mock transcripts based on active view
  useEffect(() => {
    if (activeView === 'signup') {
      setLocalTranscript("Ẹ káàrọ! Mo jẹ́ Wazobia AI. Mo lè ràn yín lówó àgbéga títí di ẹní tí ń sọ nípa ìlò láti dójú àìfojúsùn.");
      setEnglishTranscript("Good morning! I am Wazobia AI. I can help you with farming advice until you speak to someone about irrigation.");
    } else if (activeView === 'ask-ai') {
      setLocalTranscript("Nítorí ojú àìfojúsùn jẹ́ 32°C, àti idunnu jẹ́ 65%, o gbédé kí o máa tún ni ọ̀nà tó péye fún ọgbẹ̀n.");
      setEnglishTranscript("Because the temperature is 32°C and humidity is 65%, it's best to water your crops in the early morning.");
    } else if (activeView === 'simulate-alert') {
      setLocalTranscript("Ìkìlọ̀! Àpapá àìfojúsùn ọjọ́ yii jẹ́ 38°C. Jógun ọgbẹ̀n yín nígbà tó dáyé tàbí máa sún àgbé.");
      setEnglishTranscript("Warning! Today's temperature will reach 38°C. Harvest your crops early or cover them with shade cloth.");
    } else {
      setLocalTranscript("Mo jẹ́ Wazobia AI, èyí tó lè ràn yín lówó àgbéga títí di ẹní tí ń sọ nípa ìlò láti dójú àìfojúsùn.");
      setEnglishTranscript("I am Wazobia AI, which can help you with farming advice until you speak to someone about irrigation.");
    }
  }, [activeView]);

  return (
    <div className="ai-brain-panel">
      <div className="panel-header">
        <h2>Live AI Brain & Call Panel</h2>
      </div>
      
      <div className="panel-content">
        {/* Weather Card */}
        <div className="weather-card">
          <h3>🌤️ Current Weather</h3>
          {weatherData ? (
            <div className="weather-details">
              <div className="weather-item">
                <span>Temperature:</span>
                <span className="value">{weatherData.current.temperature_2m}°C</span>
              </div>
              <div className="weather-item">
                <span>Humidity:</span>
                <span className="value">{weatherData.current.relative_humidity_2m}%</span>
              </div>
              <div className="weather-item">
                <span>Wind Speed:</span>
                <span className="value">{weatherData.current.wind_speed_10m} m/s</span>
              </div>
              <div className="weather-item">
                <span>Precipitation:</span>
                <span className="value">{weatherData.current.precipitation} mm</span>
              </div>
            </div>
          ) : (
            <div>Loading weather data...</div>
          )}
        </div>
        
        {/* Audio Player */}
        <div className="audio-player">
          <h3>🔊 Audio Playback</h3>
          <div className="player-controls">
            <button className="play-button">▶️ Play</button>
            <button className="pause-button">⏸️ Pause</button>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>
          <div className="audio-status">
            Status: Ready to play
          </div>
        </div>
        
        {/* Transcripts */}
        <div className="transcripts">
          <div className="transcript-column">
            <h3>🗣️ Local Language Transcript</h3>
            <div className="transcript-content local">
              {localTranscript}
            </div>
          </div>
          
          <div className="transcript-column">
            <h3>🇬🇧 English Transcript</h3>
            <div className="transcript-content english">
              {englishTranscript}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIBrainPanel;