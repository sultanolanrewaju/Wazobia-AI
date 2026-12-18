import React, { useState, useEffect } from 'react';
import './PhoneSimulator.css';

const PhoneSimulatorPage = () => {
  const [ussdInput, setUssdInput] = useState('');
  const [currentScreen, setCurrentScreen] = useState('home');
  const [farmerData, setFarmerData] = useState({
    name: '',
    language: 'Yoruba',
    lga: ''
  });
  const [showIncomingCall, setShowIncomingCall] = useState(false);
  const [callTimer, setCallTimer] = useState(0);
  const [callActive, setCallActive] = useState(false);

  // Auto-trigger incoming call after registration
  useEffect(() => {
    if (currentScreen === 'registration-complete') {
      const timer = setTimeout(() => {
        setShowIncomingCall(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  // Call timer
  useEffect(() => {
    let interval;
    if (callActive) {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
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
    if (currentScreen === 'home') {
      setUssdInput(prev => prev + key);
    }
  };

  const handleBackspace = () => {
    if (currentScreen === 'home') {
      setUssdInput(prev => prev.slice(0, -1));
    }
  };

  const handleCallPress = () => {
    if (ussdInput === '*333*45#') {
      setCurrentScreen('register-name');
      setUssdInput('');
    } else if (currentScreen === 'register-name') {
      if (farmerData.name) {
        setCurrentScreen('register-language');
      }
    } else if (currentScreen === 'register-language') {
      setCurrentScreen('register-lga');
    } else if (currentScreen === 'register-lga') {
      if (farmerData.lga) {
        setCurrentScreen('registration-complete');
      }
    } else if (callActive) {
      setCallActive(false);
      setCallTimer(0);
      setCurrentScreen('home');
    }
  };

  const handleEndCall = () => {
    if (showIncomingCall || callActive) {
      setShowIncomingCall(false);
      setCallActive(false);
      setCallTimer(0);
      setCurrentScreen('home');
    } else {
      setCurrentScreen('home');
    }
  };

  const handleAnswerCall = () => {
    setShowIncomingCall(false);
    setCallActive(true);
    setCallTimer(0);
    setCurrentScreen('active-call');
  };

  const renderHomeScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>WazobiaAI</span>
        <span>📶</span>
      </div>
      <div className="home-content">
        <div className="operator">MTN NETWORK</div>
        <div className="time-display">12:45 PM</div>
        <div className="menu-options">
          <div className="menu-item" onClick={() => setUssdInput('*333*45#')}>
            *333*45# Register
          </div>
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
        <div className="step-indicator">Step 1 of 3</div>
        <div className="prompt">Enter your name:</div>
        <input 
          type="text" 
          className="name-input"
          value={farmerData.name}
          onChange={(e) => setFarmerData({...farmerData, name: e.target.value})}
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
        <div className="step-indicator">Step 2 of 3</div>
        <div className="prompt">Select language:</div>
        <select 
          className="language-select"
          value={farmerData.language}
          onChange={(e) => setFarmerData({...farmerData, language: e.target.value})}
        >
          <option value="Yoruba">Yoruba</option>
          <option value="Hausa">Hausa</option>
          <option value="Nupe">Nupe</option>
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
        <div className="step-indicator">Step 3 of 3</div>
        <div className="prompt">Select your LGA:</div>
        <select 
          className="lga-select"
          value={farmerData.lga}
          onChange={(e) => setFarmerData({...farmerData, lga: e.target.value})}
        >
          <option value="">Select LGA</option>
          <option value="Ilorin East">Ilorin East</option>
          <option value="Offa">Offa</option>
          <option value="Lafiagi">Lafiagi</option>
        </select>
      </div>
    </div>
  );

  const renderRegistrationCompleteScreen = () => (
    <div className="phone-screen">
      <div className="screen-header">
        <span>Success</span>
        <span>📶</span>
      </div>
      <div className="success-content">
        <div className="success-icon">🎉</div>
        <div className="success-message">Registration Complete!</div>
        <div className="success-details">
          Name: {farmerData.name}<br/>
          LGA: {farmerData.lga}<br/>
          Waiting for call...
        </div>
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
        <div className="ringing-animation">📞 RINGING...</div>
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
        </div>
        <div className="transcript-section">
          <div className="transcript-header">English:</div>
          <div className="transcript-text">Hello {farmerData.name || 'Farmer'}! This is Wazobia AI with your weather update.</div>
          <div className="transcript-header local">Yoruba:</div>
          <div className="transcript-text local">Bawo ni {farmerData.name || 'Alata'}! Emi ni Wazobia AI nipa imudojuiwọn rẹ.</div>
        </div>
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
      case 'register-name': return renderRegisterNameScreen();
      case 'register-language': return renderRegisterLanguageScreen();
      case 'register-lga': return renderRegisterLGAScreen();
      case 'registration-complete': return renderRegistrationCompleteScreen();
      case 'active-call': return renderActiveCallScreen();
      default: return renderHomeScreen();
    }
  };

  return (
    <div className="phone-simulator-page">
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
            <button className="function-button menu-button">MENU</button>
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