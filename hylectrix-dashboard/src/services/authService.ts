/**
 * Authentication service for ThingsBoard API integration
 */

import type { LoginCredentials, AuthResponse, User } from '../types/auth';
import { tokenStorage } from '../utils/tokenStorage';

// Use direct ThingsBoard URL (no Kong Gateway)
const getThingsBoardUrl = () => {
  const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
};
const API_BASE_URL = getThingsBoardUrl();

/**
 * Authentication service class
 */
export class AuthService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Authenticate user with ThingsBoard
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Authentication failed: ${response.status}`);
      }

      const authData = await response.json();
      
      // Store token temporarily to make authenticated request for user info
      const tempToken = authData.token;
      
      // Get current user info using the token
      const userResponse = await fetch(`${this.baseUrl}/api/auth/user`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${tempToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!userResponse.ok) {
        throw new Error('Failed to get user information');
      }

      const userData = await userResponse.json();
      
      // Debug: Log the raw user data from ThingsBoard
      console.log('Raw user data from ThingsBoard:', userData);
      
      // Extract user information from the user endpoint response
      const user: User = {
        id: userData.id?.id || userData.id || '',
        email: userData.email || credentials.username,
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        authority: userData.authority || 'CUSTOMER_USER',
        tenantId: userData.tenantId?.id || userData.tenantId,
        customerId: userData.customerId?.id || userData.customerId,
        additionalInfo: userData.additionalInfo,
      };

      // Debug: Log the processed user object
      console.log('Processed user object:', user);
      
      // Make logout function available globally for debugging
      (window as any).forceLogout = () => {
        console.log('Clearing all storage and reloading...');
        tokenStorage.clearAll();
        localStorage.clear();
        sessionStorage.clear();
        window.location.reload();
      };

      const authResponse: AuthResponse = {
        token: authData.token,
        refreshToken: authData.refreshToken || authData.token, // Fallback if no separate refresh token
        user,
      };

      // Store tokens and user data securely
      tokenStorage.setToken(authResponse.token);
      tokenStorage.setRefreshToken(authResponse.refreshToken);
      tokenStorage.setUser(authResponse.user);

      return authResponse;
    } catch (error) {
      console.error('Login error:', error);
      throw error instanceof Error ? error : new Error('Login failed');
    }
  }

  /**
   * Logout user and clear stored data
   */
  async logout(): Promise<void> {
    try {
      const token = tokenStorage.getToken();
      
      if (token) {
        // Attempt to logout from server (optional, as ThingsBoard may not have a logout endpoint)
        try {
          await fetch(`${this.baseUrl}/api/auth/logout`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
        } catch (error) {
          // Ignore server logout errors, still clear local storage
          console.warn('Server logout failed, clearing local storage:', error);
        }
      }
    } finally {
      // Always clear local storage
      tokenStorage.clearAll();
    }
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<string> {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${this.baseUrl}/api/auth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${refreshToken}`,
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        // If refresh fails, clear stored data and throw error
        tokenStorage.clearAll();
        throw new Error(`Token refresh failed: ${response.status}`);
      }

      const data = await response.json();
      const newToken = data.token || data.accessToken;

      if (!newToken) {
        throw new Error('No token received from refresh endpoint');
      }

      // Update stored token
      tokenStorage.setToken(newToken);
      
      // Update refresh token if provided
      if (data.refreshToken) {
        tokenStorage.setRefreshToken(data.refreshToken);
      }

      return newToken;
    } catch (error) {
      console.error('Token refresh error:', error);
      // Clear storage on refresh failure
      tokenStorage.clearAll();
      throw error instanceof Error ? error : new Error('Token refresh failed');
    }
  }

  /**
   * Get current authenticated user
   */
  getCurrentUser(): User | null {
    return tokenStorage.getUser();
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return tokenStorage.hasValidToken();
  }

  /**
   * Get current authentication token
   */
  getToken(): string | null {
    return tokenStorage.getToken();
  }

  /**
   * Validate current token and refresh if needed
   */
  async validateAndRefreshToken(): Promise<string | null> {
    try {
      if (this.isAuthenticated()) {
        return this.getToken();
      }

      // Try to refresh token
      return await this.refreshToken();
    } catch (error) {
      console.error('Token validation failed:', error);
      return null;
    }
  }

  /**
   * Change user password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      const token = this.getToken();
      
      if (!token) {
        throw new Error('No authentication token available');
      }

      const response = await fetch(`${this.baseUrl}/api/auth/changePassword`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Password change failed: ${response.status}`);
      }

      // Password changed successfully - user remains logged in
      // No need to clear tokens or force re-authentication
      console.log('Password changed successfully, user session maintained');
    } catch (error) {
      console.error('Password change error:', error);
      throw error instanceof Error ? error : new Error('Password change failed');
    }
  }
}

// Export singleton instance
export const authService = new AuthService();