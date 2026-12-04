import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  loginAdmin, 
  loginVoter, 
  validateVoterCredentials,
  tokenUtils 
} from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    voterAccessToken: localStorage.getItem('voterAccessToken'),
    voterRefreshToken: localStorage.getItem('voterRefreshToken'),
    adminAccessToken: localStorage.getItem('adminAccessToken'),
    adminRefreshToken: localStorage.getItem('adminRefreshToken'),
    user: null,
    loading: true,
    error: null
  });
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize auth state
    const initializeAuth = async () => {
      try {
        const voterAccessToken = localStorage.getItem('voterAccessToken');
        const adminAccessToken = localStorage.getItem('adminAccessToken');

        if (voterAccessToken) {
          setAuthState(prev => ({ ...prev, user: { role: 'voter' }, loading: false }));
        } else if (adminAccessToken) {
          setAuthState(prev => ({ ...prev, user: { role: 'admin' }, loading: false }));
        } else {
          setAuthState(prev => ({ ...prev, loading: false }));
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setAuthState(prev => ({ ...prev, error: 'Failed to initialize authentication', loading: false }));
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials, role) => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));

      let response;
      if (role === 'admin') {
        response = await loginAdmin(credentials);
        tokenUtils.storeAdminTokens({
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
        });
        setAuthState(prev => ({
          ...prev,
          adminAccessToken: response.data.accessToken,
          adminRefreshToken: response.data.refreshToken,
          user: { role: 'admin' },
          loading: false
        }));
      } else {
        response = await loginVoter(credentials);
        tokenUtils.storeVoterTokens({
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
        });
        setAuthState(prev => ({
          ...prev,
          voterAccessToken: response.data.accessToken,
          voterRefreshToken: response.data.refreshToken,
          user: { role: 'voter' },
          loading: false
        }));
      }

      return response;
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        error: error.response?.data?.message || 'Login failed',
        loading: false
      }));
      throw error;
    }
  };

  const logout = async () => {
    // Clear tokens locally first for immediate UI update
    tokenUtils.clearVoterTokens();
    tokenUtils.clearAdminTokens();
    setAuthState({
      voterAccessToken: null,
      voterRefreshToken: null,
      adminAccessToken: null,
      adminRefreshToken: null,
      user: null,
      loading: false,
      error: null
    });
    navigate('/');
  };

  const validateCredentials = async (credentials) => {
    try {
      const response = await validateVoterCredentials(credentials);
      return response;
    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        error: error.response?.data?.message || 'Validation failed'
      }));
      throw error;
    }
  };

  const value = {
    ...authState,
    login,
    logout,
    validateCredentials
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};