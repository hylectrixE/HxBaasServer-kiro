/**
 * Unit tests for role-based access control utilities
 */

import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasAuthority,
  hasAnyAuthority,
  isSysAdmin,
  isTenantAdmin,
  isCustomerUser,
  isAdmin,
  getUserRoleDisplayName,
  getUserPermissions,
  canAccessEntity,
  Permissions,
  RolePermissions,
} from '../roleUtils';
import { UserAuthority, type User } from '../../types/auth';

// Mock users for testing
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

describe('roleUtils', () => {
  describe('hasPermission', () => {
    it('should return true when user has the required permission', () => {
      expect(hasPermission(mockSysAdmin, Permissions.DEVICE_READ)).toBe(true);
      expect(hasPermission(mockTenantAdmin, Permissions.DEVICE_READ)).toBe(true);
      expect(hasPermission(mockCustomerUser, Permissions.DEVICE_READ)).toBe(true);
    });

    it('should return false when user does not have the required permission', () => {
      expect(hasPermission(mockCustomerUser, Permissions.DEVICE_WRITE)).toBe(false);
      expect(hasPermission(mockCustomerUser, Permissions.SYSTEM_SETTINGS)).toBe(false);
    });

    it('should return false when user is null', () => {
      expect(hasPermission(null, Permissions.DEVICE_READ)).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('should return true when user has at least one of the required permissions', () => {
      expect(hasAnyPermission(mockCustomerUser, [
        Permissions.DEVICE_READ,
        Permissions.DEVICE_WRITE
      ])).toBe(true);
    });

    it('should return false when user has none of the required permissions', () => {
      expect(hasAnyPermission(mockCustomerUser, [
        Permissions.DEVICE_WRITE,
        Permissions.SYSTEM_SETTINGS
      ])).toBe(false);
    });

    it('should return false when permissions array is empty', () => {
      expect(hasAnyPermission(mockSysAdmin, [])).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('should return true when user has all required permissions', () => {
      expect(hasAllPermissions(mockSysAdmin, [
        Permissions.DEVICE_READ,
        Permissions.DEVICE_WRITE,
        Permissions.DEVICE_DELETE
      ])).toBe(true);
    });

    it('should return false when user is missing some permissions', () => {
      expect(hasAllPermissions(mockCustomerUser, [
        Permissions.DEVICE_READ,
        Permissions.DEVICE_WRITE
      ])).toBe(false);
    });
  });

  describe('hasAuthority', () => {
    it('should return true when user has the exact authority', () => {
      expect(hasAuthority(mockSysAdmin, UserAuthority.SYS_ADMIN)).toBe(true);
      expect(hasAuthority(mockTenantAdmin, UserAuthority.TENANT_ADMIN)).toBe(true);
      expect(hasAuthority(mockCustomerUser, UserAuthority.CUSTOMER_USER)).toBe(true);
    });

    it('should return false when user has different authority', () => {
      expect(hasAuthority(mockCustomerUser, UserAuthority.SYS_ADMIN)).toBe(false);
      expect(hasAuthority(mockTenantAdmin, UserAuthority.CUSTOMER_USER)).toBe(false);
    });
  });

  describe('hasAnyAuthority', () => {
    it('should return true when user has one of the required authorities', () => {
      expect(hasAnyAuthority(mockTenantAdmin, [
        UserAuthority.SYS_ADMIN,
        UserAuthority.TENANT_ADMIN
      ])).toBe(true);
    });

    it('should return false when user has none of the required authorities', () => {
      expect(hasAnyAuthority(mockCustomerUser, [
        UserAuthority.SYS_ADMIN,
        UserAuthority.TENANT_ADMIN
      ])).toBe(false);
    });
  });

  describe('role type checks', () => {
    it('should correctly identify system admin', () => {
      expect(isSysAdmin(mockSysAdmin)).toBe(true);
      expect(isSysAdmin(mockTenantAdmin)).toBe(false);
      expect(isSysAdmin(mockCustomerUser)).toBe(false);
    });

    it('should correctly identify tenant admin', () => {
      expect(isTenantAdmin(mockSysAdmin)).toBe(false);
      expect(isTenantAdmin(mockTenantAdmin)).toBe(true);
      expect(isTenantAdmin(mockCustomerUser)).toBe(false);
    });

    it('should correctly identify customer user', () => {
      expect(isCustomerUser(mockSysAdmin)).toBe(false);
      expect(isCustomerUser(mockTenantAdmin)).toBe(false);
      expect(isCustomerUser(mockCustomerUser)).toBe(true);
    });

    it('should correctly identify admin users', () => {
      expect(isAdmin(mockSysAdmin)).toBe(true);
      expect(isAdmin(mockTenantAdmin)).toBe(true);
      expect(isAdmin(mockCustomerUser)).toBe(false);
    });
  });

  describe('getUserRoleDisplayName', () => {
    it('should return correct display names for roles', () => {
      expect(getUserRoleDisplayName(UserAuthority.SYS_ADMIN)).toBe('System Administrator');
      expect(getUserRoleDisplayName(UserAuthority.TENANT_ADMIN)).toBe('Tenant Administrator');
      expect(getUserRoleDisplayName(UserAuthority.CUSTOMER_USER)).toBe('Customer User');
    });
  });

  describe('getUserPermissions', () => {
    it('should return correct permissions for each role', () => {
      expect(getUserPermissions(mockSysAdmin)).toEqual(RolePermissions[UserAuthority.SYS_ADMIN]);
      expect(getUserPermissions(mockTenantAdmin)).toEqual(RolePermissions[UserAuthority.TENANT_ADMIN]);
      expect(getUserPermissions(mockCustomerUser)).toEqual(RolePermissions[UserAuthority.CUSTOMER_USER]);
    });

    it('should return empty array for null user', () => {
      expect(getUserPermissions(null)).toEqual([]);
    });
  });

  describe('canAccessEntity', () => {
    it('should allow system admin to access any entity', () => {
      expect(canAccessEntity(mockSysAdmin, 'any-tenant', 'any-customer')).toBe(true);
      expect(canAccessEntity(mockSysAdmin, 'different-tenant')).toBe(true);
    });

    it('should allow tenant admin to access entities in their tenant', () => {
      expect(canAccessEntity(mockTenantAdmin, 'tenant-1')).toBe(true);
      expect(canAccessEntity(mockTenantAdmin, 'tenant-1', 'any-customer')).toBe(true);
      expect(canAccessEntity(mockTenantAdmin, 'different-tenant')).toBe(false);
    });

    it('should allow customer user to access only their assigned entities', () => {
      expect(canAccessEntity(mockCustomerUser, 'tenant-1', 'customer-1')).toBe(true);
      expect(canAccessEntity(mockCustomerUser, 'tenant-1', 'different-customer')).toBe(false);
      expect(canAccessEntity(mockCustomerUser, 'different-tenant', 'customer-1')).toBe(false);
    });

    it('should deny access for null user', () => {
      expect(canAccessEntity(null, 'tenant-1', 'customer-1')).toBe(false);
    });
  });

  describe('RolePermissions mapping', () => {
    it('should have permissions defined for all user authorities', () => {
      expect(RolePermissions[UserAuthority.SYS_ADMIN]).toBeDefined();
      expect(RolePermissions[UserAuthority.TENANT_ADMIN]).toBeDefined();
      expect(RolePermissions[UserAuthority.CUSTOMER_USER]).toBeDefined();
    });

    it('should have system admin with most permissions', () => {
      const sysAdminPerms = RolePermissions[UserAuthority.SYS_ADMIN];
      const tenantAdminPerms = RolePermissions[UserAuthority.TENANT_ADMIN];
      const customerPerms = RolePermissions[UserAuthority.CUSTOMER_USER];

      expect(sysAdminPerms.length).toBeGreaterThan(tenantAdminPerms.length);
      expect(tenantAdminPerms.length).toBeGreaterThan(customerPerms.length);
    });

    it('should include system settings only for system admin', () => {
      expect(RolePermissions[UserAuthority.SYS_ADMIN]).toContain(Permissions.SYSTEM_SETTINGS);
      expect(RolePermissions[UserAuthority.TENANT_ADMIN]).not.toContain(Permissions.SYSTEM_SETTINGS);
      expect(RolePermissions[UserAuthority.CUSTOMER_USER]).not.toContain(Permissions.SYSTEM_SETTINGS);
    });

    it('should include write permissions for admins but not customer users', () => {
      expect(RolePermissions[UserAuthority.SYS_ADMIN]).toContain(Permissions.DEVICE_WRITE);
      expect(RolePermissions[UserAuthority.TENANT_ADMIN]).toContain(Permissions.DEVICE_WRITE);
      expect(RolePermissions[UserAuthority.CUSTOMER_USER]).not.toContain(Permissions.DEVICE_WRITE);
    });
  });
});