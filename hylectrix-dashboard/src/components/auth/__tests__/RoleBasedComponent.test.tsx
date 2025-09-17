/**
 * Unit tests for role-based component rendering utilities
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import {
  PermissionGuard,
  AuthorityGuard,
  AdminGuard,
  SysAdminGuard,
  TenantAdminGuard,
  CustomerUserGuard,
  withRoleGuard,
  withPermissionGuard,
} from '../RoleBasedComponent';
import { UserAuthority, type User } from '../../../types/auth';
import { Permissions } from '../../../utils/roleUtils';

// Mock the useRoles hook
const mockUseRoles = vi.fn();
vi.mock('../../../hooks/useRoles', () => ({
  useRoles: () => mockUseRoles(),
}));

const mockSysAdmin: User = {
  id: 'sys-admin-1',
  email: 'sysadmin@test.com',
  firstName: 'System',
  lastName: 'Admin',
  authority: UserAuthority.SYS_ADMIN,
  tenantId: 'tenant-1',
};

const mockTenantAdmin: User = {
  id: 'tenant-admin-1',
  email: 'tenantadmin@test.com',
  firstName: 'Tenant',
  lastName: 'Admin',
  authority: UserAuthority.TENANT_ADMIN,
  tenantId: 'tenant-1',
};

const mockCustomerUser: User = {
  id: 'customer-1',
  email: 'customer@test.com',
  firstName: 'Customer',
  lastName: 'User',
  authority: UserAuthority.CUSTOMER_USER,
  tenantId: 'tenant-1',
  customerId: 'customer-1',
};

const createMockRoleUtils = (user: User | null) => ({
  hasPermission: vi.fn((permission) => {
    if (!user) return false;
    // Simplified permission logic for testing
    switch (user.authority) {
      case UserAuthority.SYS_ADMIN:
        return true; // System admin has all permissions
      case UserAuthority.TENANT_ADMIN:
        return permission !== Permissions.SYSTEM_SETTINGS;
      case UserAuthority.CUSTOMER_USER:
        return [Permissions.DEVICE_READ, Permissions.ASSET_READ, Permissions.ALARM_READ].includes(permission);
      default:
        return false;
    }
  }),
  hasAnyPermission: vi.fn((permissions) => {
    return permissions.some((p: any) => createMockRoleUtils(user).hasPermission(p));
  }),
  hasAllPermissions: vi.fn((permissions) => {
    return permissions.every((p: any) => createMockRoleUtils(user).hasPermission(p));
  }),
  hasAuthority: vi.fn((authority) => user?.authority === authority),
  hasAnyAuthority: vi.fn((authorities) => authorities.includes(user?.authority)),
  isSysAdmin: vi.fn(() => user?.authority === UserAuthority.SYS_ADMIN),
  isTenantAdmin: vi.fn(() => user?.authority === UserAuthority.TENANT_ADMIN),
  isCustomerUser: vi.fn(() => user?.authority === UserAuthority.CUSTOMER_USER),
  isAdmin: vi.fn(() => [UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN].includes(user?.authority as UserAuthority)),
});

describe('RoleBasedComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('PermissionGuard', () => {
    it('should render children when user has required permission', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));

      render(
        <PermissionGuard permissions={Permissions.DEVICE_READ}>
          <div>Protected Content</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not render children when user lacks required permission', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));

      render(
        <PermissionGuard permissions={Permissions.DEVICE_WRITE}>
          <div>Protected Content</div>
        </PermissionGuard>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('should render fallback when user lacks permission and fallback is provided', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));

      render(
        <PermissionGuard 
          permissions={Permissions.DEVICE_WRITE}
          fallback={<div>Access Denied</div>}
        >
          <div>Protected Content</div>
        </PermissionGuard>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });

    it('should handle multiple permissions with requireAll=false (default)', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <PermissionGuard permissions={[Permissions.DEVICE_READ, Permissions.SYSTEM_SETTINGS]}>
          <div>Protected Content</div>
        </PermissionGuard>
      );

      // Should render because tenant admin has DEVICE_READ (even though not SYSTEM_SETTINGS)
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should handle multiple permissions with requireAll=true', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <PermissionGuard 
          permissions={[Permissions.DEVICE_READ, Permissions.SYSTEM_SETTINGS]}
          requireAll={true}
        >
          <div>Protected Content</div>
        </PermissionGuard>
      );

      // Should not render because tenant admin lacks SYSTEM_SETTINGS
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('AuthorityGuard', () => {
    it('should render children when user has required authority', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));

      render(
        <AuthorityGuard authorities={UserAuthority.SYS_ADMIN}>
          <div>Admin Content</div>
        </AuthorityGuard>
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('should not render children when user lacks required authority', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));

      render(
        <AuthorityGuard authorities={UserAuthority.SYS_ADMIN}>
          <div>Admin Content</div>
        </AuthorityGuard>
      );

      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });

    it('should handle multiple authorities', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <AuthorityGuard authorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}>
          <div>Admin Content</div>
        </AuthorityGuard>
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });
  });

  describe('AdminGuard', () => {
    it('should render for system admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));

      render(
        <AdminGuard>
          <div>Admin Only</div>
        </AdminGuard>
      );

      expect(screen.getByText('Admin Only')).toBeInTheDocument();
    });

    it('should render for tenant admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <AdminGuard>
          <div>Admin Only</div>
        </AdminGuard>
      );

      expect(screen.getByText('Admin Only')).toBeInTheDocument();
    });

    it('should not render for customer user', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));

      render(
        <AdminGuard>
          <div>Admin Only</div>
        </AdminGuard>
      );

      expect(screen.queryByText('Admin Only')).not.toBeInTheDocument();
    });
  });

  describe('SysAdminGuard', () => {
    it('should render only for system admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));

      render(
        <SysAdminGuard>
          <div>System Admin Only</div>
        </SysAdminGuard>
      );

      expect(screen.getByText('System Admin Only')).toBeInTheDocument();
    });

    it('should not render for tenant admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <SysAdminGuard>
          <div>System Admin Only</div>
        </SysAdminGuard>
      );

      expect(screen.queryByText('System Admin Only')).not.toBeInTheDocument();
    });
  });

  describe('TenantAdminGuard', () => {
    it('should render only for tenant admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <TenantAdminGuard>
          <div>Tenant Admin Only</div>
        </TenantAdminGuard>
      );

      expect(screen.getByText('Tenant Admin Only')).toBeInTheDocument();
    });

    it('should not render for system admin', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));

      render(
        <TenantAdminGuard>
          <div>Tenant Admin Only</div>
        </TenantAdminGuard>
      );

      expect(screen.queryByText('Tenant Admin Only')).not.toBeInTheDocument();
    });
  });

  describe('CustomerUserGuard', () => {
    it('should render only for customer user', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));

      render(
        <CustomerUserGuard>
          <div>Customer Only</div>
        </CustomerUserGuard>
      );

      expect(screen.getByText('Customer Only')).toBeInTheDocument();
    });

    it('should not render for admin users', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockTenantAdmin));

      render(
        <CustomerUserGuard>
          <div>Customer Only</div>
        </CustomerUserGuard>
      );

      expect(screen.queryByText('Customer Only')).not.toBeInTheDocument();
    });
  });

  describe('Higher-order components', () => {
    const TestComponent = ({ message }: { message: string }) => <div>{message}</div>;

    it('should render wrapped component when role guard passes', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));
      
      const GuardedComponent = withRoleGuard(TestComponent, UserAuthority.SYS_ADMIN);

      render(<GuardedComponent message="Test Message" />);

      expect(screen.getByText('Test Message')).toBeInTheDocument();
    });

    it('should not render wrapped component when role guard fails', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));
      
      const GuardedComponent = withRoleGuard(TestComponent, UserAuthority.SYS_ADMIN);

      render(<GuardedComponent message="Test Message" />);

      expect(screen.queryByText('Test Message')).not.toBeInTheDocument();
    });

    it('should render wrapped component when permission guard passes', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockSysAdmin));
      
      const GuardedComponent = withPermissionGuard(TestComponent, Permissions.DEVICE_READ);

      render(<GuardedComponent message="Test Message" />);

      expect(screen.getByText('Test Message')).toBeInTheDocument();
    });

    it('should render fallback when permission guard fails', () => {
      mockUseRoles.mockReturnValue(createMockRoleUtils(mockCustomerUser));
      
      const GuardedComponent = withPermissionGuard(
        TestComponent, 
        Permissions.DEVICE_WRITE,
        <div>No Permission</div>
      );

      render(<GuardedComponent message="Test Message" />);

      expect(screen.queryByText('Test Message')).not.toBeInTheDocument();
      expect(screen.getByText('No Permission')).toBeInTheDocument();
    });
  });
});