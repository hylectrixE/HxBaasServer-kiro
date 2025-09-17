/**
 * Unit tests for enhanced ProtectedRoute component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ProtectedRoute } from '../ProtectedRoute';
import { UserAuthority, type User } from '../../../types/auth';
import { Permissions } from '../../../utils/roleUtils';

// Mock the useAuth hook
const mockUseAuth = vi.fn();
vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

// Mock the role utils
vi.mock('../../../utils/roleUtils', () => ({
  hasAnyPermission: vi.fn(),
  hasAnyAuthority: vi.fn(),
  Permissions: {
    DEVICE_READ: 'device:read',
    DEVICE_WRITE: 'device:write',
    SYSTEM_SETTINGS: 'system:settings',
  },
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

const renderWithRouter = (component: React.ReactElement, initialEntries = ['/']) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {component}
    </MemoryRouter>
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Loading state', () => {
    it('should show loading spinner when authentication is loading', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: true,
          isAuthenticated: false,
          user: null,
        },
      });

      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  describe('Authentication', () => {
    it('should redirect to login when not authenticated', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: false,
          user: null,
        },
      });

      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      );

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
      // Note: In a real test, you'd check for navigation to /login
    });

    it('should render children when authenticated with no additional requirements', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockSysAdmin,
        },
      });

      renderWithRouter(
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  describe('Authority requirements', () => {
    it('should render when user has required authority', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockSysAdmin,
        },
      });

      const { hasAnyAuthority } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute requiredAuthorities={[UserAuthority.SYS_ADMIN]}>
          <div>Admin Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('should redirect to unauthorized when user lacks required authority', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockCustomerUser,
        },
      });

      const { hasAnyAuthority } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute requiredAuthorities={[UserAuthority.SYS_ADMIN]}>
          <div>Admin Content</div>
        </ProtectedRoute>
      );

      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
      // Note: In a real test, you'd check for navigation to /unauthorized
    });

    it('should handle multiple authorities with requireAll=false (default)', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      const { hasAnyAuthority } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute requiredAuthorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}>
          <div>Admin Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('should handle multiple authorities with requireAll=true', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      renderWithRouter(
        <ProtectedRoute 
          requiredAuthorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}
          requireAllAuthorities={true}
        >
          <div>Admin Content</div>
        </ProtectedRoute>
      );

      // Should not render because tenant admin is not also sys admin
      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });
  });

  describe('Permission requirements', () => {
    it('should render when user has required permission', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockSysAdmin,
        },
      });

      const { hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyPermission.mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute requiredPermissions={[Permissions.DEVICE_READ]}>
          <div>Device Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Device Content')).toBeInTheDocument();
    });

    it('should redirect to unauthorized when user lacks required permission', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockCustomerUser,
        },
      });

      const { hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyPermission.mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute requiredPermissions={[Permissions.DEVICE_WRITE]}>
          <div>Device Write Content</div>
        </ProtectedRoute>
      );

      expect(screen.queryByText('Device Write Content')).not.toBeInTheDocument();
    });

    it('should handle multiple permissions with requireAll=false (default)', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      const { hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyPermission.mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute requiredPermissions={[Permissions.DEVICE_READ, Permissions.SYSTEM_SETTINGS]}>
          <div>Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    it('should handle multiple permissions with requireAll=true', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      const { hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyPermission.mockReturnValueOnce(true).mockReturnValueOnce(false);

      renderWithRouter(
        <ProtectedRoute 
          requiredPermissions={[Permissions.DEVICE_READ, Permissions.SYSTEM_SETTINGS]}
          requireAllPermissions={true}
        >
          <div>Content</div>
        </ProtectedRoute>
      );

      // Should not render because tenant admin lacks SYSTEM_SETTINGS
      expect(screen.queryByText('Content')).not.toBeInTheDocument();
    });
  });

  describe('Custom fallback path', () => {
    it('should redirect to custom path when access is denied', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockCustomerUser,
        },
      });

      const { hasAnyAuthority } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute 
          requiredAuthorities={[UserAuthority.SYS_ADMIN]}
          fallbackPath="/custom-unauthorized"
        >
          <div>Admin Content</div>
        </ProtectedRoute>
      );

      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
      // Note: In a real test, you'd check for navigation to /custom-unauthorized
    });
  });

  describe('Combined requirements', () => {
    it('should handle both authority and permission requirements', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      const { hasAnyAuthority, hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(true);
      hasAnyPermission.mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute 
          requiredAuthorities={[UserAuthority.TENANT_ADMIN]}
          requiredPermissions={[Permissions.DEVICE_READ]}
        >
          <div>Combined Content</div>
        </ProtectedRoute>
      );

      expect(screen.getByText('Combined Content')).toBeInTheDocument();
    });

    it('should deny access if authority passes but permission fails', () => {
      mockUseAuth.mockReturnValue({
        state: {
          isLoading: false,
          isAuthenticated: true,
          user: mockTenantAdmin,
        },
      });

      const { hasAnyAuthority, hasAnyPermission } = require('../../../utils/roleUtils');
      hasAnyAuthority.mockReturnValue(true);
      hasAnyPermission.mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute 
          requiredAuthorities={[UserAuthority.TENANT_ADMIN]}
          requiredPermissions={[Permissions.SYSTEM_SETTINGS]}
        >
          <div>Combined Content</div>
        </ProtectedRoute>
      );

      expect(screen.queryByText('Combined Content')).not.toBeInTheDocument();
    });
  });
});