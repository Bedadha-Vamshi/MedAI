import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if token exists on load and fetch latest profile
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        try {
          // Use a direct axios call to bypass the global 401 interceptor redirect.
          // A failed profile-check on startup should silently clear the stale token,
          // NOT redirect to /login?expired=true (that is reserved for mid-session expiry).
          const { default: axios } = await import('axios');
          const response = await axios.get('/api/auth/profile', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setUser(response.data);
        } catch (error) {
          console.warn("Startup token verification failed — clearing stale session silently.", error.response?.status);
          // Silently clear stale token without expired redirect
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          localStorage.removeItem('user');
          sessionStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password, rememberMe) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password, rememberMe });
      const { token, user: userData } = response.data;

      if (rememberMe) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('user', JSON.stringify(userData));
      }

      setUser(userData);
      return { success: true, role: userData?.role };
    } catch (error) {
      console.error("Login failed:", error);
      const message = error.response?.data?.message || "Invalid credentials. Please try again.";
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (registerData) => {
    setLoading(true);
    try {
      // By default, backend assumes Role.USER if not provided, or it is passed.
      const response = await api.post('/auth/register', registerData);
      const { token, user: userData } = response.data;

      // Upon registration, auto login by default (session storage)
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error("Registration failed:", error);
      const message = error.response?.data?.message || "Registration failed. Please check inputs.";
      const fieldErrors = error.response?.data?.errors || null;
      return { success: false, error: message, errors: fieldErrors };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      // Let backend know we are logging out
      await api.post('/auth/logout');
    } catch (error) {
      console.warn("Backend logout request failed, logging out locally:", error);
    } finally {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('user');
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      const updatedUser = response.data;
      
      // Sync stored user metadata
      if (localStorage.getItem('token')) {
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      console.error("Profile update failed:", error);
      const message = error.response?.data?.message || "Failed to update profile.";
      return { success: false, error: message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
