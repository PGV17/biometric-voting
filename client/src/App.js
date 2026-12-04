import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { loadModels } from './utils/faceDetectionModels';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/layout';
import './design/global.css';

// Lazy load routes for code splitting
const VoterRoutes = lazy(() => import('./routes/voter').then(module => ({ default: module.VoterRoutes })));
const AdminRoutes = lazy(() => import('./routes/admin').then(module => ({ default: module.AdminRoutes })));
const AuthRoutes = lazy(() => import('./routes/auth').then(module => ({ default: module.AuthRoutes })));

// Loading fallback
const LoadingFallback = () => (
  <div className="layout__loading" role="status" aria-label="Loading page">
    <div className="layout__loading-spinner" aria-hidden="true" />
    <p className="layout__loading-text">Loading...</p>
  </div>
);

// Main app routes with layout
const AppRoutes = () => {
  const { user, logout } = useAuth();

  return (
    <Suspense fallback={<LoadingFallback />}>
      {/* Public routes - no layout */}
      {!user ? (
        <AuthRoutes />
      ) : (
        // Protected routes with layout
        <Layout user={user} onLogout={logout} title={user.role === 'admin' ? 'Admin Dashboard' : 'Voter Dashboard'}>
          {user.role === 'admin' ? <AdminRoutes /> : <VoterRoutes />}
        </Layout>
      )}
    </Suspense>
  );
};

function App() {
  // Preload face detection models
  useEffect(() => {
    loadModels().catch(error => {
      console.error('Error preloading face detection models:', error);
    });
  }, []);

  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;