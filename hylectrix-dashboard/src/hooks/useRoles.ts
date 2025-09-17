/**
 * Role-based access control hooks
 */

import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { UserAuthority } from '../types/auth';
import type { Permission } from '../utils/roleUtils';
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
  getUserPermissions,
  canAccessEntity,
} from '../utils/roleUtils';

/**
 * Hook for role-based access control
 */
export function useRoles() {
  const { state } = useAuth();
  const { user } = state;

  const roleUtils = useMemo(() => ({
    // Permission checks
    hasPermission: (permission: Permission) => hasPermission(user, permission),
    hasAnyPermission: (permissions: Permission[]) => hasAnyPermission(user, permissions),
    hasAllPermissions: (permissions: Permission[]) => hasAllPermissions(user, permissions),
    
    // Authority checks
    hasAuthority: (authority: UserAuthority) => hasAuthority(user, authority),
    hasAnyAuthority: (authorities: UserAuthority[]) => hasAnyAuthority(user, authorities),
    
    // Role type checks
    isSysAdmin: () => isSysAdmin(user),
    isTenantAdmin: () => isTenantAdmin(user),
    isCustomerUser: () => isCustomerUser(user),
    isAdmin: () => isAdmin(user),
    
    // Entity access checks
    canAccessEntity: (entityTenantId?: string, entityCustomerId?: string) =>
      canAccessEntity(user, entityTenantId, entityCustomerId),
    
    // Get user permissions
    getUserPermissions: () => getUserPermissions(user),
    
    // Current user info
    currentUser: user,
    currentAuthority: user?.authority,
  }), [user]);

  return roleUtils;
}

/**
 * Hook for checking specific permissions
 */
export function usePermissions(permissions: Permission | Permission[]) {
  const { hasPermission, hasAnyPermission } = useRoles();
  
  return useMemo(() => {
    if (Array.isArray(permissions)) {
      return hasAnyPermission(permissions);
    }
    return hasPermission(permissions);
  }, [permissions, hasPermission, hasAnyPermission]);
}

/**
 * Hook for checking specific authorities
 */
export function useAuthorities(authorities: UserAuthority | UserAuthority[]) {
  const { hasAuthority, hasAnyAuthority } = useRoles();
  
  return useMemo(() => {
    if (Array.isArray(authorities)) {
      return hasAnyAuthority(authorities);
    }
    return hasAuthority(authorities);
  }, [authorities, hasAuthority, hasAnyAuthority]);
}

/**
 * Hook for role-based component rendering
 */
export function useRoleBasedRendering() {
  const roleUtils = useRoles();
  
  const renderIfPermission = useMemo(() => 
    (permission: Permission, component: React.ReactNode) => {
      return roleUtils.hasPermission(permission) ? component : null;
    }, [roleUtils]
  );
  
  const renderIfAnyPermission = useMemo(() => 
    (permissions: Permission[], component: React.ReactNode) => {
      return roleUtils.hasAnyPermission(permissions) ? component : null;
    }, [roleUtils]
  );
  
  const renderIfAuthority = useMemo(() => 
    (authority: UserAuthority, component: React.ReactNode) => {
      return roleUtils.hasAuthority(authority) ? component : null;
    }, [roleUtils]
  );
  
  const renderIfAnyAuthority = useMemo(() => 
    (authorities: UserAuthority[], component: React.ReactNode) => {
      return roleUtils.hasAnyAuthority(authorities) ? component : null;
    }, [roleUtils]
  );
  
  const renderIfAdmin = useMemo(() => 
    (component: React.ReactNode) => {
      return roleUtils.isAdmin() ? component : null;
    }, [roleUtils]
  );
  
  return {
    renderIfPermission,
    renderIfAnyPermission,
    renderIfAuthority,
    renderIfAnyAuthority,
    renderIfAdmin,
    ...roleUtils,
  };
}

/**
 * Hook for entity access control
 */
export function useEntityAccess(entityTenantId?: string, entityCustomerId?: string) {
  const { canAccessEntity } = useRoles();
  
  return useMemo(() => ({
    canAccess: canAccessEntity(entityTenantId, entityCustomerId),
    canRead: canAccessEntity(entityTenantId, entityCustomerId),
    canWrite: canAccessEntity(entityTenantId, entityCustomerId),
  }), [canAccessEntity, entityTenantId, entityCustomerId]);
}