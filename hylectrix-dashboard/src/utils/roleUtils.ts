/**
 * Role-based access control utilities
 */

import { UserAuthority, type User } from '../types/auth';

/**
 * Permission definitions for different features
 */
export const Permissions = {
  // Device management permissions
  DEVICE_READ: 'device:read',
  DEVICE_WRITE: 'device:write',
  DEVICE_DELETE: 'device:delete',
  
  // Asset management permissions
  ASSET_READ: 'asset:read',
  ASSET_WRITE: 'asset:write',
  ASSET_DELETE: 'asset:delete',
  
  // Dashboard permissions
  DASHBOARD_READ: 'dashboard:read',
  DASHBOARD_WRITE: 'dashboard:write',
  DASHBOARD_DELETE: 'dashboard:delete',
  DASHBOARD_EMBED: 'dashboard:embed',
  
  // Alarm permissions
  ALARM_READ: 'alarm:read',
  ALARM_ACK: 'alarm:acknowledge',
  ALARM_CLEAR: 'alarm:clear',
  ALARM_DELETE: 'alarm:delete',
  
  // User management permissions
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  USER_DELETE: 'user:delete',
  
  // System permissions
  SYSTEM_SETTINGS: 'system:settings',
  TENANT_SETTINGS: 'tenant:settings',
  
  // Telemetry permissions
  TELEMETRY_READ: 'telemetry:read',
  TELEMETRY_WRITE: 'telemetry:write',
} as const;

export type Permission = typeof Permissions[keyof typeof Permissions];

/**
 * Role-based permission mapping
 */
export const RolePermissions: Record<UserAuthority, Permission[]> = {
  [UserAuthority.SYS_ADMIN]: [
    // System admin has all permissions
    Permissions.DEVICE_READ,
    Permissions.DEVICE_WRITE,
    Permissions.DEVICE_DELETE,
    Permissions.ASSET_READ,
    Permissions.ASSET_WRITE,
    Permissions.ASSET_DELETE,
    Permissions.DASHBOARD_READ,
    Permissions.DASHBOARD_WRITE,
    Permissions.DASHBOARD_DELETE,
    Permissions.DASHBOARD_EMBED,
    Permissions.ALARM_READ,
    Permissions.ALARM_ACK,
    Permissions.ALARM_CLEAR,
    Permissions.ALARM_DELETE,
    Permissions.USER_READ,
    Permissions.USER_WRITE,
    Permissions.USER_DELETE,
    Permissions.SYSTEM_SETTINGS,
    Permissions.TENANT_SETTINGS,
    Permissions.TELEMETRY_READ,
    Permissions.TELEMETRY_WRITE,
  ],
  
  [UserAuthority.TENANT_ADMIN]: [
    // Tenant admin has most permissions except system-level
    Permissions.DEVICE_READ,
    Permissions.DEVICE_WRITE,
    Permissions.DEVICE_DELETE,
    Permissions.ASSET_READ,
    Permissions.ASSET_WRITE,
    Permissions.ASSET_DELETE,
    Permissions.DASHBOARD_READ,
    Permissions.DASHBOARD_WRITE,
    Permissions.DASHBOARD_DELETE,
    Permissions.DASHBOARD_EMBED,
    Permissions.ALARM_READ,
    Permissions.ALARM_ACK,
    Permissions.ALARM_CLEAR,
    Permissions.ALARM_DELETE,
    Permissions.USER_READ,
    Permissions.USER_WRITE,
    Permissions.USER_DELETE,
    Permissions.TENANT_SETTINGS,
    Permissions.TELEMETRY_READ,
    Permissions.TELEMETRY_WRITE,
  ],
  
  [UserAuthority.CUSTOMER_USER]: [
    // Customer user has limited read permissions
    Permissions.DEVICE_READ,
    Permissions.ASSET_READ,
    Permissions.DASHBOARD_READ,
    Permissions.DASHBOARD_EMBED,
    Permissions.ALARM_READ,
    Permissions.ALARM_ACK,
    Permissions.TELEMETRY_READ,
  ],
};

/**
 * Check if a user has a specific permission
 */
export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user) {
    return false;
  }
  
  const userPermissions = RolePermissions[user.authority] || [];
  return userPermissions.includes(permission);
}

/**
 * Check if a user has any of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
  if (!user || permissions.length === 0) {
    return false;
  }
  
  return permissions.some(permission => hasPermission(user, permission));
}

/**
 * Check if a user has all of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
  if (!user || permissions.length === 0) {
    return false;
  }
  
  return permissions.every(permission => hasPermission(user, permission));
}

/**
 * Check if a user has a specific authority level
 */
export function hasAuthority(user: User | null, authority: UserAuthority): boolean {
  if (!user) {
    return false;
  }
  
  return user.authority === authority;
}

/**
 * Check if a user has any of the specified authority levels
 */
export function hasAnyAuthority(user: User | null, authorities: UserAuthority[]): boolean {
  if (!user || authorities.length === 0) {
    return false;
  }
  
  return authorities.includes(user.authority);
}

/**
 * Check if a user is a system administrator
 */
export function isSysAdmin(user: User | null): boolean {
  return hasAuthority(user, UserAuthority.SYS_ADMIN);
}

/**
 * Check if a user is a tenant administrator
 */
export function isTenantAdmin(user: User | null): boolean {
  return hasAuthority(user, UserAuthority.TENANT_ADMIN);
}

/**
 * Check if a user is a customer user
 */
export function isCustomerUser(user: User | null): boolean {
  return hasAuthority(user, UserAuthority.CUSTOMER_USER);
}

/**
 * Check if a user is an admin (system or tenant)
 */
export function isAdmin(user: User | null): boolean {
  return hasAnyAuthority(user, [UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]);
}

/**
 * Get user's display role name
 */
export function getUserRoleDisplayName(authority: UserAuthority): string {
  switch (authority) {
    case UserAuthority.SYS_ADMIN:
      return 'System Administrator';
    case UserAuthority.TENANT_ADMIN:
      return 'Tenant Administrator';
    case UserAuthority.CUSTOMER_USER:
      return 'Customer User';
    default:
      return 'Unknown Role';
  }
}

/**
 * Get all permissions for a user's role
 */
export function getUserPermissions(user: User | null): Permission[] {
  if (!user) {
    return [];
  }
  
  return RolePermissions[user.authority] || [];
}

/**
 * Check if user can access a specific entity based on ownership
 */
export function canAccessEntity(
  user: User | null,
  entityTenantId?: string,
  entityCustomerId?: string
): boolean {
  if (!user) {
    return false;
  }
  
  // System admin can access everything
  if (isSysAdmin(user)) {
    return true;
  }
  
  // Tenant admin can access entities in their tenant
  if (isTenantAdmin(user)) {
    return user.tenantId === entityTenantId;
  }
  
  // Customer user can only access entities assigned to their customer
  if (isCustomerUser(user)) {
    return user.tenantId === entityTenantId && user.customerId === entityCustomerId;
  }
  
  return false;
}