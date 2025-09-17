/**
 * Role-based component rendering utilities
 */

import React from 'react';
import { UserAuthority } from '../../types/auth';
import type { Permission } from '../../utils/roleUtils';
import { useRoles } from '../../hooks/useRoles';

interface RoleBasedComponentProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface PermissionBasedProps extends RoleBasedComponentProps {
  permissions: Permission | Permission[];
  requireAll?: boolean;
}

interface AuthorityBasedProps extends RoleBasedComponentProps {
  authorities: UserAuthority | UserAuthority[];
  requireAll?: boolean;
}

/**
 * Component that renders children only if user has required permissions
 */
export function PermissionGuard({ 
  children, 
  permissions, 
  requireAll = false, 
  fallback = null 
}: PermissionBasedProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRoles();
  
  const hasAccess = React.useMemo(() => {
    if (Array.isArray(permissions)) {
      return requireAll 
        ? hasAllPermissions(permissions)
        : hasAnyPermission(permissions);
    }
    return hasPermission(permissions);
  }, [permissions, requireAll, hasPermission, hasAnyPermission, hasAllPermissions]);
  
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only if user has required authorities
 */
export function AuthorityGuard({ 
  children, 
  authorities, 
  requireAll = false, 
  fallback = null 
}: AuthorityBasedProps) {
  const { hasAuthority, hasAnyAuthority } = useRoles();
  
  const hasAccess = React.useMemo(() => {
    if (Array.isArray(authorities)) {
      if (requireAll) {
        return authorities.every(authority => hasAuthority(authority));
      }
      return hasAnyAuthority(authorities);
    }
    return hasAuthority(authorities);
  }, [authorities, requireAll, hasAuthority, hasAnyAuthority]);
  
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for admin users (SYS_ADMIN or TENANT_ADMIN)
 */
export function AdminGuard({ children, fallback = null }: RoleBasedComponentProps) {
  const { isAdmin } = useRoles();
  
  return isAdmin() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for system administrators
 */
export function SysAdminGuard({ children, fallback = null }: RoleBasedComponentProps) {
  const { isSysAdmin } = useRoles();
  
  return isSysAdmin() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for tenant administrators
 */
export function TenantAdminGuard({ children, fallback = null }: RoleBasedComponentProps) {
  const { isTenantAdmin } = useRoles();
  
  return isTenantAdmin() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Component that renders children only for customer users
 */
export function CustomerUserGuard({ children, fallback = null }: RoleBasedComponentProps) {
  const { isCustomerUser } = useRoles();
  
  return isCustomerUser() ? <>{children}</> : <>{fallback}</>;
}

/**
 * Higher-order component for role-based rendering
 */
export function withRoleGuard<P extends object>(
  Component: React.ComponentType<P>,
  authorities: UserAuthority | UserAuthority[],
  fallback?: React.ReactNode
) {
  return function RoleGuardedComponent(props: P) {
    return (
      <AuthorityGuard authorities={authorities} fallback={fallback}>
        <Component {...props} />
      </AuthorityGuard>
    );
  };
}

/**
 * Higher-order component for permission-based rendering
 */
export function withPermissionGuard<P extends object>(
  Component: React.ComponentType<P>,
  permissions: Permission | Permission[],
  fallback?: React.ReactNode
) {
  return function PermissionGuardedComponent(props: P) {
    return (
      <PermissionGuard permissions={permissions} fallback={fallback}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
}

/**
 * Hook-based conditional rendering utility
 */
export function useConditionalRender() {
  const roles = useRoles();
  
  return {
    renderIf: (condition: boolean, component: React.ReactNode, fallback?: React.ReactNode) => 
      condition ? component : (fallback || null),
    
    renderIfPermission: (permission: Permission, component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.hasPermission(permission) ? component : (fallback || null),
    
    renderIfAnyPermission: (permissions: Permission[], component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.hasAnyPermission(permissions) ? component : (fallback || null),
    
    renderIfAuthority: (authority: UserAuthority, component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.hasAuthority(authority) ? component : (fallback || null),
    
    renderIfAnyAuthority: (authorities: UserAuthority[], component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.hasAnyAuthority(authorities) ? component : (fallback || null),
    
    renderIfAdmin: (component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.isAdmin() ? component : (fallback || null),
    
    renderIfSysAdmin: (component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.isSysAdmin() ? component : (fallback || null),
    
    renderIfTenantAdmin: (component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.isTenantAdmin() ? component : (fallback || null),
    
    renderIfCustomerUser: (component: React.ReactNode, fallback?: React.ReactNode) =>
      roles.isCustomerUser() ? component : (fallback || null),
  };
}