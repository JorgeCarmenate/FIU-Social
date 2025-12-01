import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import { getCurrentUser, getToken, logout as apiLogout } from '../utils/api';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getCurrentUser();
    const token = getToken();
    
    if (user && token) {
      setCurrentUser(user);
    }
    setLoading(false);
  }, []);

  const updateUser = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    setCurrentUser,
    updateUser,
    logout,
    loading,
    isAuthenticated: !!currentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
