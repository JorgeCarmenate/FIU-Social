import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const DesktopNavigation = ({ currentPath }) => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/explore', label: 'Explore', icon: '🔍' },
    { path: '/chatbot', label: 'Chatbot', icon: '🤖' },
    { path: '/organizations', label: 'Organizations', icon: '🏢' },
    { path: '/profile', label: 'Profile', icon: '👤' }
  ];

  return (
    <nav className="desktop-nav">
      <div className="nav-header">
        <h1 className="nav-logo">FIU Campus Social 🐾</h1>
      </div>

      <ul className="nav-links">
        {navItems.map((item) => (
          <li key={item.path}>
            <Link 
              to={item.path}
              className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="nav-user-section">
        <div 
          className="user-menu-trigger"
          onClick={() => setShowUserMenu(!showUserMenu)}
        >
          <div className="user-info">
            <img 
              src={currentUser?.profile_pic || 'https://via.placeholder.com/40'} 
              alt="Profile"
              className="user-avatar"
            />
            <div className="user-details">
              <p className="user-name">{currentUser?.full_name || 'User'}</p>
              <p className="user-username">@{currentUser?.user_name || 'username'}</p>
            </div>
          </div>
          <span className="menu-arrow">{showUserMenu ? '▲' : '▼'}</span>
        </div>

        {showUserMenu && (
          <div className="user-dropdown">
            <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
              <span>👤</span> View Profile
            </Link>
            <Link to="/settings" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
              <span>⚙️</span> Settings
            </Link>
            <hr className="dropdown-divider" />
            <button onClick={handleLogout} className="dropdown-item logout">
              <span>🚪</span> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default DesktopNavigation;