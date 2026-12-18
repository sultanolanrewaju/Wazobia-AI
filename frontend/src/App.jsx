import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import DashboardPage from './components/DashboardPage';
import PhoneSimulatorPage from './components/PhoneSimulatorPage';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        <Routes>
          <Route 
            path="/" 
            element={
              <DashboardPage 
                setSelectedFarmer={setSelectedFarmer}
                setActiveView={setActiveView}
              />
            } 
          />
          <Route 
            path="/phone" 
            element={<PhoneSimulatorPage />} 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
