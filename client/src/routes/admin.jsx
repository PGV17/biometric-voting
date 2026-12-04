import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from '../components/admin/AdminDashboard';
import ElectionManagement from '../components/admin/ElectionManagement';
import VoterManagement from '../components/admin/VoterManagement';
import AuditLogs from '../components/admin/AuditLogs';

export const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/elections" element={<ElectionManagement />} />
      <Route path="/admin/voters" element={<VoterManagement />} />
      <Route path="/admin/audit-logs" element={<AuditLogs />} />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
};