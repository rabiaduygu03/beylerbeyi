import React, { createContext, useState, useEffect, useContext } from 'react';
import { getProfile, login as loginService, register as registerService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      getProfile()
        .then(data => {
          if (data) {
            data.firstName = data.firstName || '';
            data.lastName = data.lastName || '';
            setUser(data);
          }
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (username, password) => {
    const data = await loginService(username, password);
    localStorage.setItem('token', data.token); // Senkron olarak hemen kaydet
    setToken(data.token);
    return data;
  };

  const register = async (userData) => {
    const data = await registerService(userData);
    localStorage.setItem('token', data.token); // Senkron olarak hemen kaydet
    setToken(data.token);
    return data;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('beylerbeyi-orders');
    localStorage.clear();
    sessionStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ token, user, isAdmin: user?.role === 'Admin', loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
