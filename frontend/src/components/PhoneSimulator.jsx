import React, { useState } from 'react';
import './PhoneSimulator.css';

const PhoneSimulator = ({ activeView, setActiveView, selectedFarmer, setSelectedFarmer }) => {
  const [ussdInput, setUssdInput] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+2348012345678');
  const [currentScreen, setCurrentScreen] = useState('home'); // home, ussd, incoming-call, crop-input
  const [farmerData, setFarmerData] = useState({
    name: '',
    language: 'Yoruba',
    lga: ''
  });
  const [crops, setCrops] = useState('');

  const handleDial = (number) => {
    if (number === '*333*45#') {
      setCurrentScreen('ussd');
      setUssdInput('*333*45#');
    }
  };

  const handleUSSDSubmit = () => {
    if (currentScreen === 'ussd') {
      // Show welcome screen
      setCurrentScreen('welcome');
    } else if (currentScreen === 'welcome') {
      // Collect name
      setCurrentScreen('collect-name');
    } else if (currentScreen === 'collect-name' && farmerData.name) {
      // Collect language
      setCurrentScreen('collect-language');
    } else if (currentScreen === 'collect-language' && farmerData.language) {
      // Collect LGA
      setCurrentScreen('collect-lga');
    } else if (currentScreen === 'collect-lga' && farmerData.lga) {
      // Trigger incoming call
      setCurrentScreen('incoming-call');
    }
  };

  const handleAnswerCall = () => {
    setCurrentScreen('crop-input');
  };

  const handleCropSubmit = () => {
    // In a real app, this would send data to the backend
    console.log('Farmer registered:', { ...farmerData, crops });
    setCurrentScreen('confirmation');
    
    // Reset after a delay
    setTimeout(() => {
      setCurrentScreen('home');
      setFarmerData({ name: '', language: 'Yoruba', lga: '' });
      setCrops('');
    }, 3000);
  };

  return (
    <div className="phone-simulator">
      <div className="phone-frame">
        <div className="phone-screen-container">
          {currentScreen}
        </div>
        
        <div className="phone-keypad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(num => (
            <button 
              key={num} 
              onClick={() => {
                if (num === '*' || num === '#' || typeof num === 'number') {
                  if (currentScreen === 'ussd') {
                    setUssdInput(ussdInput + num);
                  }
                }
              }}
              className="keypad-button"
            >
              {num}
            </button>
          ))}
          <button className="keypad-button call-button">CALLTYPE</button>
          <button 
            className="keypad-button call-button" 
            onClick={() => {
              if (ussdInput === '*333*45#') {
                handleUSSDSubmit();
              }
            }}
          >
            CALL
          </button>
          <button className="keypad-button end-button">END</button>
        </div>
      </div>
    </div>
  );
};

export default PhoneSimulator;