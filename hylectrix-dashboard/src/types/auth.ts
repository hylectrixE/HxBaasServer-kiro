/**
 * Authentication-related TypeScript interfaces and types
 */

export const UserAuthority = {
  SYS_ADMIN: 'SYS_ADMIN',
  TENANT_ADMIN: 'TENANT_ADMIN',
  CUSTOMER_USER: 'CUSTOMER_USER'
} as const;

export type UserAuthority = typeof UserAuthority[keyof typeof UserAuthority];

export interface EntityId {
  id: string;
  entityType: string;
}

export interface User {
  id: string | EntityId;
  email: string;
  firstName: string;
  lastName: string;
  authority: UserAuthority;
  tenantId?: string | EntityId;
  customerId?: string | EntityId;
  phone?: string;
  createdTime?: number;
  additionalInfo?: Record<string, any>;
}

export interface UserSettings {
  general?: {
    language?: string;
    theme?: string;
    unitSystem?: string;
  };
  homeDashboard?: {
    dashboardId?: string;
    hideToolbar?: boolean;
  };
  [key: string]: any;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType {
  state: AuthState;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<string>;
  clearError: () => void;
}

// Export UserSettings for use in other modules
export type { UserSettings };