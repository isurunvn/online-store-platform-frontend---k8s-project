import React, { ReactNode, useEffect } from 'react';
import { LockOutlined } from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

const ProtectedRoute: React.FC<{ children: ReactNode; requiredRole?: string }> = ({ children, requiredRole }) => {
  const { isAuthenticated, initialized, keycloak } = useAuth();

  // Send visitors to sign in, and bring them back to the page they asked for.
  useEffect(() => {
    if (initialized && !isAuthenticated) keycloak.login({ redirectUri: window.location.href });
  }, [initialized, isAuthenticated, keycloak]);

  if (!initialized || !isAuthenticated) return <LoadingSpinner />;

  if (requiredRole && !keycloak.hasRealmRole(requiredRole)) {
    return <EmptyState icon={<LockOutlined />} title="You don't have access to this page" hint={`It needs the ${requiredRole} role.`} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
