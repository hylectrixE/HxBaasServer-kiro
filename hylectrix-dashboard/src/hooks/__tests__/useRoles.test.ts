/**
 * Unit tests for role-based hooks
 */

import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useRoles, usePermissions, useAuthorities, useEntityAccess } from '../useRoles';
import { UserAuthority, type User } from '../../types/auth';
import { Permissions } from '../../utils/roleUtils';

// Mock the useAuth hook
const mockUseAuth = vi.fn();
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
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

describe('useRoles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('with system admin user', () => {
    it('should return correct role utilities for system admin', () => {
      mockUseAuth.mockReturnValue({
        state: {
          user: mockSysAdmin,
          token: 'mock-token',
          refreshToken: 'mock-refresh-token',
          isAuthenticated: true,
          isLoading: false,
          error: null,
        },
      });

      const { result } = renderHook(() => useRoles());

      expect(result.current.isSysAdmin()).toBe(true);
      expect(result.current.isTenantAdmin()).toBe(false);
      expect(result.current.isCustomerUser()).toBe(false);
      expect(result.current.isAdmin()).toBe(true);
      expect(result.current.hasPermission(Permissions.SYSTEM_SETTINGS)).toBe(true);
      expect(result.current.hasAuthority(UserAuthority.SYS_ADMIN)).toBe(true);
    });
  });

  describe('with tenant admin user', () => {
    it('should return correct role utilities for tenant admin', () => {
      mockUseAuth.mockReturnValue({
        state: {
          user: mockTenantAdmin,
          token: 'mock-token',
          refreshToken: 'mock-refresh-token',
          isAuthenticated: true,
          isLoading: false,
          error: null,
        },
      });

      const { result } = renderHook(() => useRoles());

      expect(result.current.isSysAdmin()).toBe(false);
      expect(result.current.isTenantAdmin()).toBe(true);
      expect(result.current.isCustomerUser()).toBe(false);
      expect(result.current.isAdmin()).toBe(true);
      expect(result.current.hasPermission(Permissions.DEVICE_WRITE)).toBe(true);
      expect(result.current.hasPermission(Permissions.SYSTEM_SETTINGS)).toBe(false);
      expect(result.current.hasAuthority(UserAuthority.TENANT_ADMIN)).toBe(true);
    });
  });

  describe('with customer user', () => {
    it('should return correct role utilities for customer user', () => {
      mockUseAuth.mockReturnValue({
        state: {
          user: mockCustomerUser,
          token: 'mock-token',
          refreshToken: 'mock-refresh-token',
          isAuthenticated: true,
          isLoading: false,
          error: null,
        },
      });

      const { result } = renderHook(() => useRoles());

      expect(result.current.isSysAdmin()).toBe(false);
      expect(result.current.isTenantAdmin()).toBe(false);
      expect(result.current.isCustomerUser()).toBe(true);
      expect(result.current.isAdmin()).toBe(false);
      expect(result.current.hasPermission(Permissions.DEVICE_READ)).toBe(true);
      expect(result.current.hasPermission(Permissions.DEVICE_WRITE)).toBe(false);
      expect(result.current.hasAuthority(UserAuthority.CUSTOMER_USER)).toBe(true);
    });
  });

  describe('with no user', () => {
    it('should return false for all checks when no user is authenticated', () => {
      mockUseAuth.mockReturnValue({
        state: {
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        },
      });

      const { result } = renderHook(() => useRoles());

      expect(result.current.isSysAdmin()).toBe(false);
      expect(result.current.isTenantAdmin()).toBe(false);
      expect(result.current.isCustomerUser()).toBe(false);
      expect(result.current.isAdmin()).toBe(false);
      expect(result.current.hasPermission(Permissions.DEVICE_READ)).toBe(false);
      expect(result.current.hasAuthority(UserAuthority.SYS_ADMIN)).toBe(false);
    });
  });
});

describe('usePermissions', () => {
  it('should return true when user has single permission', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockSysAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => usePermissions(Permissions.DEVICE_READ));

    expect(result.current).toBe(true);
  });

  it('should return true when user has any of multiple permissions', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockTenantAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => usePermissions([
      Permissions.DEVICE_READ,
      Permissions.SYSTEM_SETTINGS
    ]));

    expect(result.current).toBe(true); // Has DEVICE_READ but not SYSTEM_SETTINGS
  });

  it('should return false when user has none of the permissions', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockCustomerUser, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => usePermissions([
      Permissions.DEVICE_WRITE,
      Permissions.SYSTEM_SETTINGS
    ]));

    expect(result.current).toBe(false);
  });
});

describe('useAuthorities', () => {
  it('should return true when user has single authority', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockSysAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useAuthorities(UserAuthority.SYS_ADMIN));

    expect(result.current).toBe(true);
  });

  it('should return true when user has any of multiple authorities', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockTenantAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useAuthorities([
      UserAuthority.SYS_ADMIN,
      UserAuthority.TENANT_ADMIN
    ]));

    expect(result.current).toBe(true);
  });

  it('should return false when user has none of the authorities', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockCustomerUser, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useAuthorities([
      UserAuthority.SYS_ADMIN,
      UserAuthority.TENANT_ADMIN
    ]));

    expect(result.current).toBe(false);
  });
});

describe('useEntityAccess', () => {
  it('should allow system admin to access any entity', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockSysAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useEntityAccess('any-tenant', 'any-customer'));

    expect(result.current.canAccess).toBe(true);
    expect(result.current.canRead).toBe(true);
    expect(result.current.canWrite).toBe(true);
  });

  it('should allow tenant admin to access entities in their tenant', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockTenantAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useEntityAccess('tenant-1', 'any-customer'));

    expect(result.current.canAccess).toBe(true);
  });

  it('should deny tenant admin access to entities in other tenants', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockTenantAdmin, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useEntityAccess('other-tenant', 'any-customer'));

    expect(result.current.canAccess).toBe(false);
  });

  it('should allow customer user to access their assigned entities', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockCustomerUser, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useEntityAccess('tenant-1', 'customer-1'));

    expect(result.current.canAccess).toBe(true);
  });

  it('should deny customer user access to other customer entities', () => {
    mockUseAuth.mockReturnValue({
      state: { user: mockCustomerUser, isAuthenticated: true, isLoading: false, error: null },
    });

    const { result } = renderHook(() => useEntityAccess('tenant-1', 'other-customer'));

    expect(result.current.canAccess).toBe(false);
  });
});