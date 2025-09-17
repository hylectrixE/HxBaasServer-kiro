/**
 * Tests for RoleBasedAccess component
 */

import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { RoleBasedAccess, AssetManagementAccess } from '../RoleBasedAccess';
import { useRoles } from '../../../hooks/useRoles';
import { Permissions } from '../../../utils/roleUtils';

// Mock the useRoles hook
vi.mock('../../../hooks/useRoles');
const mockUseRoles = vi.mocked(useRoles);

describe('RoleBasedAccess', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when user has required permissions', () => {
    mockUseRoles.mockReturnValue({
      hasAnyPermission: vi.fn().mockReturnValue(true),
      isCustomerUser: vi.fn().mockReturnValue(false),
      currentUser: { authority: 'TENANT_ADMIN' },
      hasPermission: vi.fn(),
      hasAllPermissions: vi.fn(),
      hasAuthority: vi.fn(),
      hasAnyAuthority: vi.fn(),
      isSysAdmin: vi.fn(),
      isTenantAdmin: vi.fn(),
      isAdmin: vi.fn(),
      canAccessEntity: vi.fn(),
      getUserPermissions: vi.fn(),
      currentAuthority: 'TENANT_ADMIN',
    });

    render(
      <RoleBasedAccess requiredPermissions={[Permissions.ASSET_READ]}>
        <div>Protected Content</div>
      </RoleBasedAccess>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('renders access denied when user lacks permissions', () => {
    mockUseRoles.mockReturnValue({
      hasAnyPermission: vi.fn().mockReturnValue(false),
      isCustomerUser: vi.fn().mockReturnValue(true),
      currentUser: { authority: 'CUSTOMER_USER' },
      hasPermission: vi.fn(),
      hasAllPermissions: vi.fn(),
      hasAuthority: vi.fn(),
      hasAnyAuthority: vi.fn(),
      isSysAdmin: vi.fn(),
      isTenantAdmin: vi.fn(),
      isAdmin: vi.fn(),
      canAccessEntity: vi.fn(),
      getUserPermissions: vi.fn(),
      currentAuthority: 'CUSTOMER_USER',
    });

    render(
      <RoleBasedAccess requiredPermissions={[Permissions.ASSET_WRITE]}>
        <div>Protected Content</div>
      </RoleBasedAccess>
    );

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders children when no permissions are required', () => {
    mockUseRoles.mockReturnValue({
      hasAnyPermission: vi.fn(),
      isCustomerUser: vi.fn(),
      currentUser: null,
      hasPermission: vi.fn(),
      hasAllPermissions: vi.fn(),
      hasAuthority: vi.fn(),
      hasAnyAuthority: vi.fn(),
      isSysAdmin: vi.fn(),
      isTenantAdmin: vi.fn(),
      isAdmin: vi.fn(),
      canAccessEntity: vi.fn(),
      getUserPermissions: vi.fn(),
      currentAuthority: undefined,
    });

    render(
      <RoleBasedAccess>
        <div>Public Content</div>
      </RoleBasedAccess>
    );

    expect(screen.getByText('Public Content')).toBeInTheDocument();
  });

  it('renders custom fallback component when provided', () => {
    mockUseRoles.mockReturnValue({
      hasAnyPermission: vi.fn().mockReturnValue(false),
      isCustomerUser: vi.fn().mockReturnValue(false),
      currentUser: { authority: 'CUSTOMER_USER' },
      hasPermission: vi.fn(),
      hasAllPermissions: vi.fn(),
      hasAuthority: vi.fn(),
      hasAnyAuthority: vi.fn(),
      isSysAdmin: vi.fn(),
      isTenantAdmin: vi.fn(),
      isAdmin: vi.fn(),
      canAccessEntity: vi.fn(),
      getUserPermissions: vi.fn(),
      currentAuthority: 'CUSTOMER_USER',
    });

    render(
      <RoleBasedAccess 
        requiredPermissions={[Permissions.ASSET_WRITE]}
        fallbackComponent={<div>Custom Fallback</div>}
      >
        <div>Protected Content</div>
      </RoleBasedAccess>
    );

    expect(screen.getByText('Custom Fallback')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});

describe('AssetManagementAccess', () => {
  it('requires ASSET_READ permission', () => {
    const mockHasAnyPermission = vi.fn().mockReturnValue(true);
    mockUseRoles.mockReturnValue({
      hasAnyPermission: mockHasAnyPermission,
      isCustomerUser: vi.fn().mockReturnValue(false),
      currentUser: { authority: 'TENANT_ADMIN' },
      hasPermission: vi.fn(),
      hasAllPermissions: vi.fn(),
      hasAuthority: vi.fn(),
      hasAnyAuthority: vi.fn(),
      isSysAdmin: vi.fn(),
      isTenantAdmin: vi.fn(),
      isAdmin: vi.fn(),
      canAccessEntity: vi.fn(),
      getUserPermissions: vi.fn(),
      currentAuthority: 'TENANT_ADMIN',
    });

    render(
      <AssetManagementAccess>
        <div>Asset Management</div>
      </AssetManagementAccess>
    );

    expect(mockHasAnyPermission).toHaveBeenCalledWith([Permissions.ASSET_READ]);
    expect(screen.getByText('Asset Management')).toBeInTheDocument();
  });
});