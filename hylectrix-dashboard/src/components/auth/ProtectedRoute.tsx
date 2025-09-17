/**
 * Protected route component for authentication and authorization
 */
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import type { UserAuthority } from '../../types/auth';
import type { Permission } from '../../utils/roleUtils';
import { hasAnyPermission, hasAnyAuthority } from '../../utils/roleUtils';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredAuthorities?: UserAuthority[];
  requiredPermissions?: Permission[];
  requireAllAuthorities?: boolean;
  requireAllPermissions?: boolean;
  fallbackPath?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredAuthorities = [],
  requiredPermissions = [],
  requireAllAuthorities = false,
  requireAllPermissions = false,
  fallbackPath = '/unauthorized'
}: ProtectedRouteProps) {
  const { state } = useAuth();
  const location = useLocation();

  // Show loading spinner while authentication is being initialized
  if (state.isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!state.isAuthenticated || !state.user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check authority requirements
  if (requiredAuthorities.length > 0) {
    const hasRequiredAuthority = requireAllAuthorities
      ? requiredAuthorities.every(authority => state.user!.authority === authority)
      : hasAnyAuthority(state.user, requiredAuthorities);
    
    if (!hasRequiredAuthority) {
      return <Navigate to={fallbackPath} replace />;
    }
  }

  // Check permission requirements
  if (requiredPermissions.length > 0) {
    const hasRequiredPermission = requireAllPermissions
      ? requiredPermissions.every(permission => hasAnyPermission(state.user, [permission]))
      : hasAnyPermission(state.user, requiredPermissions);
    
    if (!hasRequiredPermission) {
      return <Navigate to={fallbackPath} replace />;
    }
  }

  return <>{children}</>;
}