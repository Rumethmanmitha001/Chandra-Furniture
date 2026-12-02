import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext({
  seller: null,
  isAuthenticated: false,
  isLoading: true,
  requestOtp: async () => {},
  verifyOtp: async () => {},
  logout: async () => {},
});

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes inactivity auto-logout

export function AuthProvider({ children }) {
  const [seller, setSeller] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check current session on mount
  const checkSession = useCallback(async () => {
    try {
      const res = await apiRequest('/seller/auth/me');
      if (res.success && res.user) {
        setSeller(res.user);
      } else {
        setSeller(null);
      }
    } catch (err) {
      setSeller(null);
      localStorage.removeItem('chandra_seller_token');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Auto logout on inactivity
  useEffect(() => {
    if (!seller) return;

    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        console.warn('Session expired due to inactivity');
        logout();
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [seller]);

  const requestOtp = async (identifier) => {
    return await apiRequest('/seller/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  };

  const verifyOtp = async (identifier, otp) => {
    const res = await apiRequest('/seller/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier, otp }),
    });

    if (res.success && res.user) {
      setSeller(res.user);
      if (res.token) {
        localStorage.setItem('chandra_seller_token', res.token);
      }
    }
    return res;
  };

  const logout = async () => {
    try {
      await apiRequest('/seller/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn('Logout error', e);
    } finally {
      setSeller(null);
      localStorage.removeItem('chandra_seller_token');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        seller,
        isAuthenticated: !!seller,
        isLoading,
        requestOtp,
        verifyOtp,
        logout,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
