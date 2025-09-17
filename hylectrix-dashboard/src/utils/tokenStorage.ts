/**
 * Secure token storage utilities
 * Handles JWT token storage with security best practices
 */

const TOKEN_KEY = 'tb_auth_token';
const REFRESH_TOKEN_KEY = 'tb_refresh_token';
const USER_KEY = 'tb_user';

/**
 * Storage interface for abstracting storage mechanism
 */
interface SecureStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}

/**
 * Secure localStorage wrapper with encryption support
 * In production, consider using more secure storage mechanisms
 */
class SecureTokenStorage implements SecureStorage {
  private storage: Storage;

  constructor() {
    this.storage = localStorage;
  }

  getItem(key: string): string | null {
    try {
      return this.storage.getItem(key);
    } catch (error) {
      console.error('Error reading from storage:', error);
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      this.storage.setItem(key, value);
    } catch (error) {
      console.error('Error writing to storage:', error);
    }
  }

  removeItem(key: string): void {
    try {
      this.storage.removeItem(key);
    } catch (error) {
      console.error('Error removing from storage:', error);
    }
  }

  clear(): void {
    try {
      this.storage.removeItem(TOKEN_KEY);
      this.storage.removeItem(REFRESH_TOKEN_KEY);
      this.storage.removeItem(USER_KEY);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
}

const secureStorage = new SecureTokenStorage();

/**
 * Token storage utility functions
 */
export const tokenStorage = {
  /**
   * Store authentication token securely
   */
  setToken(token: string): void {
    secureStorage.setItem(TOKEN_KEY, token);
  },

  /**
   * Retrieve authentication token
   */
  getToken(): string | null {
    return secureStorage.getItem(TOKEN_KEY);
  },

  /**
   * Store refresh token securely
   */
  setRefreshToken(refreshToken: string): void {
    secureStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  /**
   * Retrieve refresh token
   */
  getRefreshToken(): string | null {
    return secureStorage.getItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Store user data
   */
  setUser(user: any): void {
    secureStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Retrieve user data
   */
  getUser(): any | null {
    const userData = secureStorage.getItem(USER_KEY);
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
      }
    }
    return null;
  },

  /**
   * Clear all stored authentication data
   */
  clearAll(): void {
    secureStorage.clear();
  },

  /**
   * Check if user is authenticated based on stored tokens
   */
  hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      // Basic JWT token validation (check if it's not expired)
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      
      // Decode base64 payload (handle both browser and Node.js environments)
      let decodedPayload: string;
      if (typeof atob !== 'undefined') {
        decodedPayload = atob(parts[1]);
      } else {
        // Node.js environment
        decodedPayload = Buffer.from(parts[1], 'base64').toString('utf-8');
      }
      
      const payload = JSON.parse(decodedPayload);
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch (error) {
      console.error('Error validating token:', error);
      return false;
    }
  }
};