import React, { Suspense, lazy } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { LoadingFallback } from '../components/ui/LoadingFallback';

// Lazy load route modules for code splitting
const AuthRoutes = lazy(() => import('./auth').then(module => ({ default: module.AuthRoutes })));
const VoterRoutes = lazy(() => import('./voter').then(module => ({ default: module.VoterRoutes })));
const AdminRoutes = lazy(() => import('./admin').then(module => ({ default: module.AdminRoutes })));

// 404 page component
const NotFound = () => (
  <div className="layout__empty">
    <div className="layout__empty-icon" aria-hidden="true">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
    </div>
    <h2 className="layout__empty-title">404</h2>
    <p className="layout__empty-message">Page not found</p>
    <NavLink to="/" className="btn btn--primary">
      Return Home
    </NavLink>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<AuthRoutes />} />
        
        {/* Protected Voter Routes */}
        <Route path="/vote/*" element={<VoterRoutes />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin/*" element={<AdminRoutes />} />
        
        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

// Keep the old exports for backward compatibility
export { default as ProtectedRoute } from './ProtectedRoute';
export { default as PublicRoute } from './PublicRoute';