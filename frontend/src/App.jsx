import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import DashboardLayout from './components/DashboardLayout';
import DashboardOverview from './components/DashboardOverview';
import FarmersTable from './components/FarmersTable';
import CallLogs from './components/CallLogs';
import PhoneSimulatorPage from './components/PhoneSimulatorPage';
import Header from './components/Header';
import './App.css';
import LandingPage from './components/LandingPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('isAuthenticated') === 'true'
  );

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <div className="app">
      {isAuthenticated && <Header />}
      
      <main className="main-content">
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            } 
          />
          
          <Route 
            path="/dashboard" 
            element={
              !isAuthenticated ? (
                <Navigate to="/login" replace />
              ) : (
                <DashboardLayout onLogout={handleLogout} />
              )
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="farmers" element={<FarmersTable />} />
            <Route path="call-logs" element={<CallLogs />} />
          </Route>
          
          <Route 
            path="/phone" 
            element={<PhoneSimulatorPage />} 
          />
          
          <Route 
            path="/" 
            element={<LandingPage/>} 
          />
          
          <Route 
            path="*" 
            element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
