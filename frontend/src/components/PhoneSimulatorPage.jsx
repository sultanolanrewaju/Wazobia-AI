import React, { useState, useEffect, useRef } from 'react';
import {
  createFarmer,
  initiateOutboundCall,
  processInboundCall
} from '../services/api.js';
import './PhoneSimulator.css';

const LGA_COORDINATES = {
  'Ilorin East': { lat: 8.5000, lon: 4.5500 },
  Offa: { lat: 8.1491, lon: 4.7207 },
  Lafiagi: { lat: 8.8530, lon: 5.4167 }
};

const CROP_OPTIONS = [
  { key: '1', name: 'Maize' },
  { key: '2', name: 'Rice' },
  { key: '3', name: 'Cassava' }
];

const CALL_VOICE = 'umar';

const PhoneSimulatorPage = () => {
  const [ussdInput, setUssdInput] = useState('');
  const [currentScreen, setCurrentScreen] = useState('home');
  const [farmerData, setFarmerData] = useState({
    name: '',
    language: 'Yoruba',
    lga: ''
  });
  const [selectedCrops, setSelectedCrops] = useState([]);
  const [showIncomingCall, setShowIncomingCall] = useState(false);
  const [incomingCallType, setIncomingCallType] = useState('weekly_briefing');
  const [callTimer, setCallTimer] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [showQuestionInput, setShowQuestionInput] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [callMenuVisible, setCallMenuVisible] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [listeningStatus, setListeningStatus] = useState('Click mic to speak');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const recognitionRef = useRef(null);
  const containerRef = useRef(null);

  // Check if speech synthesis and recognition are supported
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSpeechSupported(true);
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechRecognitionSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        setQuestionText(spoken);
        setListeningStatus('Captured!');
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setListeningStatus('Error: ' + event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Focus the phone simulator when entering USSD or crop selection screens
  useEffect(() => {
    if ((currentScreen === 'ussd-input' || currentScreen === 'register-crops') && containerRef.current) {
      containerRef.current.focus();
    }
  }, [currentScreen]);

  const toggleCropByKey = (key) => {
    const option = CROP_OPTIONS.find((item) => item.key === key);
    if (!option) return;

    setSelectedCrops((prev) =>
      prev.includes(option.name)
        ? prev.filter((c) => c !== option.name)
        : [...prev, option.name]
    );
  };

  // Direct keyboard input for USSD and numbered crop selection screens
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;

      if (currentScreen === 'ussd-input') {
        if (event.key === 'Backspace') {
          event.preventDefault();
          setUssdInput((prev) => prev.slice(0, -1));
        } else if (event.key === 'Enter') {
          event.preventDefault();
          if (ussdInput === '*333*45#' || ussdInput.endsWith('*333*45#')) {
            setCurrentScreen('register-name');
            setUssdInput('');
          }
        } else if (event.key.length === 1 && /[0-9*#]/.test(event.key)) {
          event.preventDefault();
          setUssdInput((prev) => prev + event.key);
        }
      } else if (currentScreen === 'register-crops') {
        if (['1', '2', '3'].includes(event.key)) {
          event.preventDefault();
          toggleCropByKey(event.key);
        } else if (event.key === 'Enter' && selectedCrops.length > 0) {
          event.preventDefault();
          createFarmerInBackend();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentScreen, ussdInput, selectedCrops]);

  // Call timer
  useEffect(() => {
    let interval;
    if (callActive) {
      interval = setInterval(() => {
        setCallTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [callActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleKeyPress = (key) => {
    if (currentScreen === 'home' || currentScreen === 'ussd-input') {
      if (currentScreen === 'home') {
        setCurrentScreen('ussd-input');
      }
      setUssdInput((prev) => prev + key);
    } else if (currentScreen === 'register-crops') {
      toggleCropByKey(key);
    }
  };

  const handleBackspace = () => {
    if (currentScreen === 'home' || currentScreen === 'ussd-input') {
      setUssdInput((prev) => prev.slice(0, -1));
    }
  };

  const getCoordinatesForLGA = (lga) => {
    return LGA_COORDINATES[lga] || LGA_COORDINATES['Ilorin East'];
  };

  const createFarmerInBackend = async () => {
    if (submitting || selectedCrops.length === 0) return;
    setSubmitting(true);
    setStatusMessage('Saving registration...');

    try {
      const farmerToCreate = {
        name: farmerData.name.trim(),
        language: farmerData.language,
        lga: farmerData.lga,
        coordinates: getCoordinatesForLGA(farmerData.lga),
        crops: selectedCrops
      };

      const createdFarmer = await createFarmer(farmerToCreate);
      localStorage.setItem('currentFarmerId', createdFarmer._id);
      setStatusMessage('');
    } catch (error) {
      console.error('Error creating farmer:', error);
      setStatusMessage('Saved locally (offline demo mode)');
    } finally {
      setSubmitting(false);
      setCurrentScreen('registration-complete');
    }
  };

  const stopSpeaking = () => {
    if (speechSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    setAiSpeaking(false);
  };

  const speakText = (text, language = 'English', onFinish) => {
    if (!speechSupported || !text) {
      if (onFinish) onFinish();
      return;
    }

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const languageMap = {
      Yoruba: 'yo-NG',
      Hausa: 'ha-NG',
      English: 'en-NG'
    };

    utterance.lang = languageMap[language] || 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    utterance.onstart = () => setAiSpeaking(true);
    utterance.onend = () => {
      setAiSpeaking(false);
      if (onFinish) onFinish();
    };
    utterance.onerror = () => {
      setAiSpeaking(false);
      if (onFinish) onFinish();
    };

    window.speechSynthesis.speak(utterance);
  };

  const playAudio = (audioUrl, fallbackText, language, onFinish) => {
    if (!audioUrl) {
      speakText(fallbackText, language, onFinish);
      return;
    }

    const audio = new Audio(audioUrl);
    setAiSpeaking(true);
    audio.onended = () => {
      setAiSpeaking(false);
      if (onFinish) onFinish();
    };
    audio.onerror = () => {
      setAiSpeaking(false);
      speakText(fallbackText, language, onFinish);
    };
    audio.play().catch((error) => {
      console.error('Error playing audio:', error);
      setAiSpeaking(false);
      speakText(fallbackText, language, onFinish);
    });
  };

  const handleQuestionSubmit = async () => {
    const farmerId = localStorage.getItem('currentFarmerId');
    if (!farmerId || !questionText.trim()) return;

    setStatusMessage('Asking Wazobia AI...');
    try {
      const response = await processInboundCall(farmerId, questionText.trim(), CALL_VOICE);
      const advice = response.advice || { english: '', local: '' };
      setShowQuestionInput(false);
      setQuestionText('');
      setCallMenuVisible(true);
      setStatusMessage('');

      const audioUrl = response.speech?.localAudio || response.speech?.englishAudio || null;
      playAudio(audioUrl, advice.local || advice.english, farmerData.language);
    } catch (error) {
      console.error('Error processing inbound call:', error);
      setStatusMessage('Could not reach AI backend');
    }
  };

  const triggerOutboundDemoCall = (type) => {
    const farmerId = localStorage.getItem('currentFarmerId');
    if (!farmerId) {
      setStatusMessage('Register a farmer first');
      return;
    }
    stopSpeaking();
    setCallActive(false);
    setCallTimer(0);
    setShowQuestionInput(false);
    setCallMenuVisible(false);
    setIncomingCallType(type);
    setShowIncomingCall(true);
  };

  const handleOpenInboundQuestion = () => {
    const farmerId = localStorage.getItem('currentFarmerId');
    if (!farmerId) {
      setStatusMessage('Register a farmer first');
      return;
    }
    setCallActive(true);
    setCallTimer(0);
    setCallMenuVisible(false);
    setShowQuestionInput(true);
    setStatusMessage('');
    setCurrentScreen('active-call');
  };

  const handleCallPress = () => {
    if (ussdInput === '*333*45#' || (currentScreen === 'ussd-input' && ussdInput.endsWith('*333*45#'))) {
      setCurrentScreen('register-name');
      setUssdInput('');
    } else if (currentScreen === 'register-name') {
      if (farmerData.name.trim()) {
        setCurrentScreen('register-language');
      }
    } else if (currentScreen === 'register-language') {
      setCurrentScreen('register-lga');
    } else if (currentScreen === 'register-lga') {
      if (farmerData.lga) {
        setSelectedCrops([]);
        setCurrentScreen('register-crops');
      }
    } else if (currentScreen === 'register-crops') {
      if (selectedCrops.length > 0) {
        createFarmerInBackend();
      }
    } else if (currentScreen === 'registration-complete') {
      setCurrentScreen('home');
      setStatusMessage('');
    } else if (showQuestionInput) {
      handleQuestionSubmit();
    } else if (callActive) {
      handleEndCall();
    }
  };

  const handleEndCall = () => {
    stopSpeaking();
    setShowIncomingCall(false);
    setCallActive(false);
    setCallTimer(0);
    setCurrentScreen('home');
    setShowQuestionInput(false);
    setCallMenuVisible(false);
    setStatusMessage('');
  };

  const handleAnswerCall = async () => {
    setShowIncomingCall(false);
    setCallActive(true);
    setCallTimer(0);
    setShowQuestionInput(false);
    setCallMenuVisible(false);
    setCurrentScreen('active-call');

    const farmerId = localStorage.getItem('currentFarmerId');
    const afterSpeech = () => {
      setCallMenuVisible(true);
    };

    if (farmerId) {
      try {
        const callResponse = await initiateOutboundCall(farmerId, incomingCallType, CALL_VOICE);
        const advice = callResponse.advice || { english: '', local: '' };
        const audioUrl = callResponse.speech?.localAudio || callResponse.speech?.englishAudio || null;
        const spokenText = advice.local || advice.english;
        playAudio(audioUrl, spokenText, farmerData.language, afterSpeech);
        return;
      } catch (error) {
        console.error('Error initiating call:', error);
        setStatusMessage('Could not reach AI backend');
      }
    }

    afterSpeech();
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setListeningStatus('Click mic to speak');
    } else {
      try {
        const languageCodes = {
          Yoruba: 'yo-NG',
          Hausa: 'ha-NG',
          English: 'en-NG'
        };
        recognitionRef.current.lang = languageCodes[farmerData.language] || 'en-NG';
        recognitionRef.current.start();
        setIsListening(true);
        setListeningStatus('Listening... Speak now');
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setListeningStatus('Error starting voice input');
        setIsListening(false);
      }
    }
  };

  const hasRegisteredFarmer = Boolean(localStorage.getItem('currentFarmerId'));

  const renderHomeScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>WazobiaAI</span>
        <span>📶</span>
      </div>
      <div className="home-content">
        <div className="operator">MTN NETWORK</div>
        <div className="time-display">12:45 PM</div>
        {statusMessage && <div className="listening-status">{statusMessage}</div>}
        <div className="menu-options">
          <div
            className="menu-item"
            onClick={() => {
              setUssdInput('');
              setCurrentScreen('ussd-input');
            }}
          >
            *333*45# Register
          </div>
          {hasRegisteredFarmer && (
            <>
              <div className="menu-item" onClick={handleOpenInboundQuestion}>
                Ask Wazobia AI
              </div>
              <div className="menu-item" onClick={() => triggerOutboundDemoCall('emergency_alert')}>
                Simulate Weather Alert
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderUSSDInputScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>USSD</span>
        <span>📶</span>
      </div>
      <div className="ussd-input-screen">
        <div
          className="lcd-display"
          style={{
            backgroundColor: '#7d8a6b',
            minHeight: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Courier New, monospace',
            fontSize: '16px',
            wordBreak: 'break-all'
          }}
        >
          {ussdInput || 'Enter USSD code:'}
        </div>
        <div className="instructions">
          Dial *333*45# for registration<br />
          <small>Type on keyboard or use keypad • Press CALL when done</small>
        </div>
      </div>
    </div>
  );

  const renderRegisterNameScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Registration</span>
        <span>📶</span>
      </div>
      <div className="registration-content">
        <div className="step-indicator">Step 1 of 4</div>
        <div className="prompt">Enter your name:</div>
        <input
          type="text"
          className="name-input"
          value={farmerData.name}
          onChange={(e) => setFarmerData({ ...farmerData, name: e.target.value })}
          placeholder="Your name"
        />
      </div>
    </div>
  );

  const renderRegisterLanguageScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Registration</span>
        <span>📶</span>
      </div>
      <div className="registration-content">
        <div className="step-indicator">Step 2 of 4</div>
        <div className="prompt">Select language:</div>
        <select
          className="language-select"
          value={farmerData.language}
          onChange={(e) => setFarmerData({ ...farmerData, language: e.target.value })}
        >
          <option value="Yoruba">Yoruba</option>
          <option value="Hausa">Hausa</option>
          <option value="English">English</option>
        </select>
      </div>
    </div>
  );

  const renderRegisterLGAScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Registration</span>
        <span>📶</span>
      </div>
      <div className="registration-content">
        <div className="step-indicator">Step 3 of 4</div>
        <div className="prompt">Select your LGA:</div>
        <select
          className="lga-select"
          value={farmerData.lga}
          onChange={(e) => setFarmerData({ ...farmerData, lga: e.target.value })}
        >
          <option value="">Select LGA</option>
          <option value="Ilorin East">Ilorin East</option>
          <option value="Offa">Offa</option>
          <option value="Lafiagi">Lafiagi</option>
        </select>
      </div>
    </div>
  );

  const renderRegisterCropsScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Registration</span>
        <span>📶</span>
      </div>
      <div className="registration-content">
        <div className="step-indicator">Step 4 of 4</div>
        <div className="prompt">Select crop(s) by number:</div>
        <div className="crop-select-list">
          {CROP_OPTIONS.map((crop) => {
            const isSelected = selectedCrops.includes(crop.name);
            return (
              <button
                key={crop.key}
                type="button"
                className={`crop-select-item ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleCropByKey(crop.key)}
              >
                {crop.key}. {crop.name} {isSelected ? '✓' : ''}
              </button>
            );
          })}
        </div>
        <div className="instructions">
          <small>
            Press 1, 2, or 3 • Press CALL to finish
          </small>
        </div>
        {statusMessage && <div className="listening-status">{statusMessage}</div>}
      </div>
    </div>
  );

  const renderRegistrationCompleteScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Message</span>
        <span>📶</span>
      </div>
      <div className="success-content">
        <div className="success-icon">✓</div>
        <div className="success-message">Thank you for registering to WazobiaAI</div>
        <div className="success-details">
          Name: {farmerData.name}<br />
          Language: {farmerData.language}<br />
          LGA: {farmerData.lga}<br />
          Crops: {selectedCrops.join(', ')}
        </div>
        {statusMessage && <div className="listening-status">{statusMessage}</div>}
        <button
          type="button"
          className="menu-item"
          onClick={() => {
            setCurrentScreen('home');
            setStatusMessage('');
          }}
        >
          Back to Menu
        </button>
      </div>
    </div>
  );

  const renderIncomingCallScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Incoming Call</span>
        <span>📶</span>
      </div>
      <div className="call-content">
        <div className="caller-id">Wazobia AI</div>
        <div className="ringing-animation">
          {incomingCallType === 'emergency_alert' ? '⚠️ WEATHER ALERT' : '📞 RINGING...'}
        </div>
        <div className="call-buttons">
          <button className="answer-button" onClick={handleAnswerCall}>
            ANSWER
          </button>
          <button className="decline-button" onClick={handleEndCall}>
            DECLINE
          </button>
        </div>
      </div>
    </div>
  );

  const renderActiveCallScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Active Call</span>
        <span>📶</span>
      </div>
      <div className="active-call-content">
        <div className="call-info">
          <div className="caller-name">Wazobia AI</div>
          <div className="call-timer">{formatTime(callTimer)}</div>
          {aiSpeaking && <div className="audio-status">🔊 AI Speaking...</div>}
          {statusMessage && <div className="listening-status">{statusMessage}</div>}
        </div>

        {showQuestionInput && (
          <div className="crop-content">
            <div className="crop-prompt">
              Ask a farming question:
            </div>
            <textarea
              className="crop-input"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleQuestionSubmit();
                }
              }}
              placeholder="e.g. What can I plant now?"
            />
            <div className="voice-input-section">
              {speechRecognitionSupported && (
                <button
                  type="button"
                  className={`mic-button ${isListening ? 'listening' : ''}`}
                  onClick={toggleVoiceInput}
                >
                  {isListening ? '⏹ Stop' : '🎤 Speak'}
                </button>
              )}
              <button
                type="button"
                className="mic-button send-question-button"
                onClick={handleQuestionSubmit}
                disabled={!questionText.trim()}
              >
                Ask AI
              </button>
            </div>
            <div className="listening-status">{listeningStatus}</div>
          </div>
        )}

        {callMenuVisible && !showQuestionInput && (
          <div className="call-menu">
            <div className="menu-options">
              <div
                className="menu-item"
                onClick={() => {
                  setCallMenuVisible(false);
                  setShowQuestionInput(true);
                }}
              >
                Ask a Question
              </div>
              <div
                className="menu-item"
                onClick={() => triggerOutboundDemoCall('weekly_briefing')}
              >
                Weather Briefing
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderScreen = () => {
    if (showIncomingCall && !callActive) {
      return renderIncomingCallScreen();
    }

    if (callActive) {
      return renderActiveCallScreen();
    }

    switch (currentScreen) {
      case 'home': return renderHomeScreen();
      case 'ussd-input': return renderUSSDInputScreen();
      case 'register-name': return renderRegisterNameScreen();
      case 'register-language': return renderRegisterLanguageScreen();
      case 'register-lga': return renderRegisterLGAScreen();
      case 'register-crops': return renderRegisterCropsScreen();
      case 'registration-complete': return renderRegistrationCompleteScreen();
      case 'active-call': return renderActiveCallScreen();
      default: return renderHomeScreen();
    }
  };

  return (
    <div
      ref={containerRef}
      className="phone-simulator-page"
      tabIndex="0"
      style={{ outline: 'none' }}
    >
      <div className="page-header">
        <h2>itel it2160 Feature Phone Simulator</h2>
      </div>

      <div className="phone-frame">
        <div className="phone-screen-container">
          {renderScreen()}
        </div>

        <div className="phone-keypad">
          <div className="keypad-row">
            <button className="keypad-button" onClick={() => handleKeyPress('1')}>1</button>
            <button className="keypad-button" onClick={() => handleKeyPress('2')}>2</button>
            <button className="keypad-button" onClick={() => handleKeyPress('3')}>3</button>
          </div>
          <div className="keypad-row">
            <button className="keypad-button" onClick={() => handleKeyPress('4')}>4</button>
            <button className="keypad-button" onClick={() => handleKeyPress('5')}>5</button>
            <button className="keypad-button" onClick={() => handleKeyPress('6')}>6</button>
          </div>
          <div className="keypad-row">
            <button className="keypad-button" onClick={() => handleKeyPress('7')}>7</button>
            <button className="keypad-button" onClick={() => handleKeyPress('8')}>8</button>
            <button className="keypad-button" onClick={() => handleKeyPress('9')}>9</button>
          </div>
          <div className="keypad-row">
            <button className="keypad-button" onClick={() => handleKeyPress('*')}>*</button>
            <button className="keypad-button" onClick={() => handleKeyPress('0')}>0</button>
            <button className="keypad-button" onClick={() => handleKeyPress('#')}>#</button>
          </div>

          <div className="function-keys">
            <button className="function-button backspace-button" onClick={handleBackspace}>⌫</button>
            <button className="function-button menu-button" onClick={() => setCurrentScreen('home')}>MENU</button>
          </div>

          <div className="call-buttons-row">
            <button className="call-button end-button" onClick={handleEndCall}>END</button>
            <button className="call-button call-start-button" onClick={handleCallPress}>CALL</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneSimulatorPage;
