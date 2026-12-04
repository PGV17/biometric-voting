import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import VoterLogin from '../components/auth/VoterLogin';
import VoterRegistration from '../components/auth/VoterRegistration';
import AdminLogin from '../components/auth/AdminLogin';
import LandingPage from '../components/LandingPage';

export const AuthRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<VoterLogin />} />
      <Route path="/register" element={<VoterRegistration />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};