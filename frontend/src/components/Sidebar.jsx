import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ userRole, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      id: 'overview',
      title: 'Home (Overview)',
      path: '/dashboard'
    },
    {
      id: 'farmers',
      title: 'Farmers',
      path: '/dashboard/farmers'
    },
    {
      id: 'call-logs',
      title: 'Call Logs / Advisory History',
      path: '/dashboard/call-logs'
    }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    onLogout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
<div className="sidebar-flex">
  <div> <img src="/remove.png" alt="" /></div>
      <div className="sidebar-header">
        <h2>Wazobia AI</h2>
        <p>{userRole === 'government' ? 'Government Portal' : 'Founder Portal'}</p>
      </div>
</div>
      
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={location.pathname === item.path ? 'nav-button active' : 'nav-button'}
                onClick={() => handleNavigation(item.path)}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;