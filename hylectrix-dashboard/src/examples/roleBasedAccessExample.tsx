/**
 * Example demonstrating role-based access control usage
 */


import { Button, Card, CardContent, Typography, Box } from '@mui/material';
import { 
  PermissionGuard, 
  AuthorityGuard, 
  AdminGuard,
  SysAdminGuard,
  TenantAdminGuard,
  CustomerUserGuard 
} from '../components/auth/RoleBasedComponent';
import { useRoles, usePermissions, useAuthorities } from '../hooks/useRoles';
import { UserAuthority } from '../types/auth';
import { Permissions } from '../utils/roleUtils';

/**
 * Example component showing different role-based rendering approaches
 */
export function RoleBasedAccessExample() {
  const roles = useRoles();
  const canManageDevices = usePermissions([Permissions.DEVICE_WRITE, Permissions.DEVICE_DELETE]);
  const isAdminUser = useAuthorities([UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Role-Based Access Control Examples
      </Typography>

      {/* Current User Info */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Current User Information
          </Typography>
          <Typography>
            Authority: {roles.currentAuthority || 'Not authenticated'}
          </Typography>
          <Typography>
            Is Admin: {roles.isAdmin() ? 'Yes' : 'No'}
          </Typography>
          <Typography>
            Can Manage Devices: {canManageDevices ? 'Yes' : 'No'}
          </Typography>
        </CardContent>
      </Card>

      {/* Permission-based rendering */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Permission-Based Components
          </Typography>
          
          <PermissionGuard permissions={Permissions.DEVICE_READ}>
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              View Devices
            </Button>
          </PermissionGuard>

          <PermissionGuard permissions={Permissions.DEVICE_WRITE}>
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              Create Device
            </Button>
          </PermissionGuard>

          <PermissionGuard permissions={Permissions.DEVICE_DELETE}>
            <Button variant="outlined" color="error" sx={{ mr: 1, mb: 1 }}>
              Delete Device
            </Button>
          </PermissionGuard>

          <PermissionGuard 
            permissions={[Permissions.DEVICE_WRITE, Permissions.DEVICE_DELETE]}
            requireAll={true}
          >
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Full Device Management
            </Button>
          </PermissionGuard>

          <PermissionGuard 
            permissions={Permissions.SYSTEM_SETTINGS}
            fallback={
              <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
                System settings require admin privileges
              </Typography>
            }
          >
            <Button variant="contained" color="secondary" sx={{ mr: 1, mb: 1 }}>
              System Settings
            </Button>
          </PermissionGuard>
        </CardContent>
      </Card>

      {/* Authority-based rendering */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Authority-Based Components
          </Typography>

          <AuthorityGuard authorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}>
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              Admin Panel
            </Button>
          </AuthorityGuard>

          <SysAdminGuard>
            <Button variant="contained" color="primary" sx={{ mr: 1, mb: 1 }}>
              System Admin Only
            </Button>
          </SysAdminGuard>

          <TenantAdminGuard>
            <Button variant="contained" color="secondary" sx={{ mr: 1, mb: 1 }}>
              Tenant Admin Only
            </Button>
          </TenantAdminGuard>

          <CustomerUserGuard>
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              Customer Features
            </Button>
          </CustomerUserGuard>

          <AdminGuard fallback={
            <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
              Administrative features not available
            </Typography>
          }>
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Admin Features
            </Button>
          </AdminGuard>
        </CardContent>
      </Card>

      {/* Hook-based conditional rendering */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Hook-Based Conditional Rendering
          </Typography>

          {roles.hasPermission(Permissions.ALARM_READ) && (
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              View Alarms
            </Button>
          )}

          {roles.hasAnyPermission([Permissions.ALARM_ACK, Permissions.ALARM_CLEAR]) && (
            <Button variant="outlined" sx={{ mr: 1, mb: 1 }}>
              Manage Alarms
            </Button>
          )}

          {isAdminUser && (
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Admin Dashboard
            </Button>
          )}

          {roles.isSysAdmin() && (
            <Button variant="contained" color="error" sx={{ mr: 1, mb: 1 }}>
              System Controls
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Entity access example */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Entity Access Control
          </Typography>
          
          <Typography variant="body2" sx={{ mb: 2 }}>
            Entity access is typically used in service layers and API calls:
          </Typography>

          <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
            <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace' }}>
{`// Example usage in a service
const deviceService = {
  async getDevice(deviceId: string) {
    const device = await api.getDevice(deviceId);
    
    if (!roles.canAccessEntity(device.tenantId, device.customerId)) {
      throw new Error('Access denied');
    }
    
    return device;
  }
};`}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

/**
 * Example of using ProtectedRoute with role requirements
 */
export function ProtectedRouteExample() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Protected Route Examples
      </Typography>

      <Typography variant="body1" sx={{ mb: 2 }}>
        Here are examples of how to use ProtectedRoute in your routing configuration:
      </Typography>

      <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
        <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace' }}>
{`import { ProtectedRoute } from './components/auth';
import { UserAuthority } from './types/auth';
import { Permissions } from './utils/roleUtils';

// Basic authentication check
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>

// Require specific authority
<ProtectedRoute requiredAuthorities={[UserAuthority.SYS_ADMIN]}>
  <SystemSettingsPage />
</ProtectedRoute>

// Require any of multiple authorities
<ProtectedRoute requiredAuthorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}>
  <AdminPanelPage />
</ProtectedRoute>

// Require specific permissions
<ProtectedRoute requiredPermissions={[Permissions.DEVICE_WRITE]}>
  <DeviceManagementPage />
</ProtectedRoute>

// Require all permissions
<ProtectedRoute 
  requiredPermissions={[Permissions.DEVICE_WRITE, Permissions.DEVICE_DELETE]}
  requireAllPermissions={true}
>
  <AdvancedDeviceManagementPage />
</ProtectedRoute>

// Combined requirements
<ProtectedRoute 
  requiredAuthorities={[UserAuthority.TENANT_ADMIN]}
  requiredPermissions={[Permissions.TENANT_SETTINGS]}
>
  <TenantSettingsPage />
</ProtectedRoute>

// Custom fallback path
<ProtectedRoute 
  requiredAuthorities={[UserAuthority.SYS_ADMIN]}
  fallbackPath="/admin-access-denied"
>
  <SystemAdminPage />
</ProtectedRoute>`}
        </Typography>
      </Box>
    </Box>
  );
}