/**
 * Role-based access wrapper component that handles unauthorized access gracefully
 */

import type { ReactNode } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { Lock as LockIcon, Dashboard as DashboardIcon } from '@mui/icons-material';
import { useRoles } from '../../hooks/useRoles';
import { Permissions } from '../../utils/roleUtils';
import type { Permission } from '../../utils/roleUtils';

interface RoleBasedAccessProps {
  children: ReactNode;
  requiredPermissions?: Permission[];
  fallbackComponent?: ReactNode;
  showFallback?: boolean;
}

interface AccessDeniedProps {
  message?: string;
  showDashboardButton?: boolean;
  onGoToDashboard?: () => void;
}

function AccessDenied({ 
  message = "You don't have permission to access this page.", 
  showDashboardButton = true,
  onGoToDashboard 
}: AccessDeniedProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        p: 4,
      }}
    >
      <Paper
        sx={{
          p: 4,
          textAlign: 'center',
          maxWidth: 500,
          width: '100%',
        }}
      >
        <LockIcon
          sx={{
            fontSize: 64,
            color: 'error.main',
            mb: 2,
          }}
        />
        
        <Typography variant="h4" component="h1" gutterBottom>
          Access Denied
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {message}
        </Typography>
        
        {showDashboardButton && (
          <Button
            variant="contained"
            startIcon={<DashboardIcon />}
            onClick={onGoToDashboard}
            sx={{ mt: 2 }}
          >
            Go to Dashboard
          </Button>
        )}
      </Paper>
    </Box>
  );
}

export function RoleBasedAccess({
  children,
  requiredPermissions = [],
  fallbackComponent,
  showFallback = true,
}: RoleBasedAccessProps) {
  const { hasAnyPermission, isCustomerUser } = useRoles();

  // If no permissions are required, show the content
  if (requiredPermissions.length === 0) {
    return <>{children}</>;
  }

  // Check if user has any of the required permissions
  const hasAccess = hasAnyPermission(requiredPermissions);

  if (hasAccess) {
    return <>{children}</>;
  }

  // If access is denied and we should show fallback
  if (showFallback) {
    if (fallbackComponent) {
      return <>{fallbackComponent}</>;
    }

    // Provide specific messages based on user role and required permissions
    let message = "You don't have permission to access this page.";
    
    if (isCustomerUser()) {
      if (requiredPermissions.includes(Permissions.ASSET_WRITE) || 
          requiredPermissions.includes(Permissions.DEVICE_WRITE)) {
        message = "As a customer user, you have read-only access to assets and devices. Contact your administrator for write permissions.";
      } else if (requiredPermissions.includes(Permissions.DASHBOARD_WRITE)) {
        message = "As a customer user, you can view dashboards but cannot create or modify them. Contact your administrator if you need dashboard management access.";
      } else if (requiredPermissions.includes(Permissions.USER_READ)) {
        message = "User management is not available for customer users. Contact your administrator for user-related operations.";
      }
    }

    return (
      <AccessDenied 
        message={message}
        onGoToDashboard={() => window.location.href = '/dashboard'}
      />
    );
  }

  // Don't render anything if showFallback is false
  return null;
}

// Specific access components for common use cases
export function AssetManagementAccess({ children }: { children: ReactNode }) {
  return (
    <RoleBasedAccess requiredPermissions={[Permissions.ASSET_READ]}>
      {children}
    </RoleBasedAccess>
  );
}

export function DeviceManagementAccess({ children }: { children: ReactNode }) {
  return (
    <RoleBasedAccess requiredPermissions={[Permissions.DEVICE_READ]}>
      {children}
    </RoleBasedAccess>
  );
}

export function DashboardManagementAccess({ children }: { children: ReactNode }) {
  return (
    <RoleBasedAccess requiredPermissions={[Permissions.DASHBOARD_READ]}>
      {children}
    </RoleBasedAccess>
  );
}

export function AdminOnlyAccess({ children }: { children: ReactNode }) {
  return (
    <RoleBasedAccess 
      requiredPermissions={[Permissions.USER_READ, Permissions.TENANT_SETTINGS]}
    >
      {children}
    </RoleBasedAccess>
  );
}