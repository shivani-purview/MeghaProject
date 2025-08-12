// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import apiService from '../Services/ApiService';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [tokenExpiryTime, setTokenExpiryTime] = useState(0);
  const [loading, setLoading] = useState(true);

  // On first load, decide auth from token
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userName = localStorage.getItem('userName');
    const userId = localStorage.getItem('userId');

    if (token && !apiService.isTokenExpired()) {
      setIsAuthenticated(true);
      setUser({ userName, userId });
      updateTokenExpiry();
    } else {
      apiService.clearAuthData();
    }
    setLoading(false);
  }, []);

  // Monitor token expiry each minute
  useEffect(() => {
    if (!isAuthenticated) return;
    const t = setInterval(() => {
      const mins = apiService.getTokenExpiryTime();
      setTokenExpiryTime(mins);
      if (mins <= 0) logout();
    }, 60000);
    return () => clearInterval(t);
  }, [isAuthenticated]);

  const updateTokenExpiry = () => {
    setTokenExpiryTime(apiService.getTokenExpiryTime());
  };

  const login = async (userId, password) => {
    const res = await apiService.login(userId, password);
    setIsAuthenticated(true);
    setUser({ userName: res.userName, userId: res.userId });
    updateTokenExpiry();
    return res;
  };

  const logout = () => {
    apiService.clearAuthData();
    setIsAuthenticated(false);
    setUser(null);
    setTokenExpiryTime(0);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, tokenExpiryTime, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};