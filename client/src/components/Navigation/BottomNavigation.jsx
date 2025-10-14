// components/Navigation/BottomNavigation.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const BottomNavigation = ({ currentPath }) => {
  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/explore', label: 'Explore', icon: '🔍' },
    { path: '/chatbot', label: 'Chat', icon: '🤖' },
    { path: '/organizations', label: 'Orgs', icon: '🏢' },
    { path: '/profile', label: 'Profile', icon: '👤' }
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <Link 
          key={item.path}
          to={item.path}
          className={`nav-item ${currentPath === item.path ? 'active' : ''}`}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomNavigation;