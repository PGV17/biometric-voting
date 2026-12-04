import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import VotingPage from '../components/voter/VotingPage';
import ElectionVotingPage from '../components/voter/ElectionVotingPage';

export const VoterRoutes = () => {
  return (
    <Routes>
      <Route path="/vote" element={<VotingPage />} />
      <Route path="/vote/elections" element={<VotingPage />} />
      <Route path="/vote/elections/:id" element={<ElectionVotingPage />} />
      <Route path="/vote/profile" element={<VotingPage />} />
      <Route path="*" element={<Navigate to="/vote" replace />} />
    </Routes>
  );
};