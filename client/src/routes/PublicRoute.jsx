import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LoadingFallback } from '../components/ui';

export const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingFallback message="Loading..." />;
  }

  if (user) {
    // Redirect to appropriate page based on role
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/vote'} replace />;
  }

  return children;
};

export default PublicRoute;