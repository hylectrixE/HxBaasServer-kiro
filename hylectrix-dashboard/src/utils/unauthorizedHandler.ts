/**
 * Unauthorized access handling utilities
 */

import type { NavigateFunction } from 'react-router-dom';
import { UserAuthority } from '../types/auth';
import type { Permission } from './roleUtils';

export interface UnauthorizedAccessInfo {
  reason: 'authentication' | 'authorization' | 'permission' | 'entity_access';
  requiredAuthorities?: UserAuthority[];
  requiredPermissions?: Permission[];
  currentAuthority?: UserAuthority;
  attemptedPath?: string;
  entityId?: string;
  message?: string;
}

/**
 * Handle unauthorized access with appropriate redirects and logging
 */
export function handleUnauthorizedAccess(
  navigate: NavigateFunction,
  info: UnauthorizedAccessInfo,
  options: {
    logToConsole?: boolean;
    showNotification?: boolean;
    customRedirectPath?: string;
  } = {}
) {
  const {
    logToConsole = true,
    showNotification = false,
    customRedirectPath
  } = options;

  // Log unauthorized access attempt
  if (logToConsole) {
    console.warn('Unauthorized access attempt:', {
      reason: info.reason,
      path: info.attemptedPath,
      user: info.currentAuthority,
      required: info.requiredAuthorities || info.requiredPermissions,
      timestamp: new Date().toISOString(),
    });
  }

  // Determine redirect path based on reason
  let redirectPath = customRedirectPath;
  
  if (!redirectPath) {
    switch (info.reason) {
      case 'authentication':
        redirectPath = '/login';
        break;
      case 'authorization':
      case 'permission':
      case 'entity_access':
        redirectPath = '/unauthorized';
        break;
      default:
        redirectPath = '/unauthorized';
    }
  }

  // Navigate to appropriate page
  navigate(redirectPath, {
    replace: true,
    state: {
      unauthorizedInfo: info,
      from: info.attemptedPath,
    },
  });

  // Show notification if requested (would need to be implemented with notification system)
  if (showNotification) {
    // This would integrate with your notification system
    console.info('Notification: Access denied -', getUnauthorizedMessage(info));
  }
}

/**
 * Get user-friendly message for unauthorized access
 */
export function getUnauthorizedMessage(info: UnauthorizedAccessInfo): string {
  if (info.message) {
    return info.message;
  }

  switch (info.reason) {
    case 'authentication':
      return 'Please log in to access this page.';
    
    case 'authorization':
      if (info.requiredAuthorities) {
        const roleNames = info.requiredAuthorities.map(auth => 
          auth.replace('_', ' ').toLowerCase()
        ).join(' or ');
        return `This page requires ${roleNames} access.`;
      }
      return 'You do not have the required role to access this page.';
    
    case 'permission':
      if (info.requiredPermissions) {
        return 'You do not have the required permissions to perform this action.';
      }
      return 'Insufficient permissions to access this resource.';
    
    case 'entity_access':
      return 'You do not have access to this resource.';
    
    default:
      return 'Access denied.';
  }
}

/**
 * Create unauthorized access info for authentication failure
 */
export function createAuthenticationError(attemptedPath?: string): UnauthorizedAccessInfo {
  return {
    reason: 'authentication',
    attemptedPath,
    message: 'Authentication required',
  };
}

/**
 * Create unauthorized access info for authorization failure
 */
export function createAuthorizationError(
  requiredAuthorities: UserAuthority[],
  currentAuthority?: UserAuthority,
  attemptedPath?: string
): UnauthorizedAccessInfo {
  return {
    reason: 'authorization',
    requiredAuthorities,
    currentAuthority,
    attemptedPath,
  };
}

/**
 * Create unauthorized access info for permission failure
 */
export function createPermissionError(
  requiredPermissions: Permission[],
  currentAuthority?: UserAuthority,
  attemptedPath?: string
): UnauthorizedAccessInfo {
  return {
    reason: 'permission',
    requiredPermissions,
    currentAuthority,
    attemptedPath,
  };
}

/**
 * Create unauthorized access info for entity access failure
 */
export function createEntityAccessError(
  entityId: string,
  currentAuthority?: UserAuthority,
  attemptedPath?: string
): UnauthorizedAccessInfo {
  return {
    reason: 'entity_access',
    entityId,
    currentAuthority,
    attemptedPath,
    message: 'You do not have access to this resource',
  };
}

/**
 * Hook for handling unauthorized access in components
 */
export function useUnauthorizedHandler() {
  return {
    handleUnauthorizedAccess,
    getUnauthorizedMessage,
    createAuthenticationError,
    createAuthorizationError,
    createPermissionError,
    createEntityAccessError,
  };
}