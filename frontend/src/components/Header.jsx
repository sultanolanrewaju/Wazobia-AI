import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const location = useLocation();

  // Only show header for authenticated routes
  const showHeader = location.pathname !== '/login' && location.pathname !== '/';

  if (!showHeader) {
    return null;
  }

  return (
    <header className="top-bar">
      <h1>Wazobia AI — Offline Farming Assistant</h1>
      <nav className="navigation">
        <Link 
          to="/dashboard" 
          className={location.pathname === '/dashboard' ? 'nav-link active' : 'nav-link'}
        >
          Dashboard
        </Link>
        <Link 
          to="/phone" 
          className={location.pathname === '/phone' ? 'nav-link active' : 'nav-link'}
        >
          Phone Simulator
        </Link>
      </nav>
    </header>
  );
};

export default Header;