/**
 * User service for ThingsBoard user management operations
 */

import { BaseApiService } from './apiService';
import { HttpClient } from './httpClient';
import type { User, UserSettings } from '../types/auth';

/**
 * User service implementation
 */
export class UserService extends BaseApiService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<User> {
    return this.get<User>('/auth/user');
  }

  /**
   * Get user settings
   */
  async getUserSettings(): Promise<UserSettings> {
    return this.get<UserSettings>('/user/settings');
  }

  /**
   * Get user settings by type
   */
  async getUserSettingsByType(type: string): Promise<any> {
    return this.get<any>(`/user/settings/${type}`);
  }

  /**
   * Update user settings
   */
  async updateUserSettings(settings: UserSettings): Promise<UserSettings> {
    return this.post<UserSettings>('/user/settings', settings);
  }

  /**
   * Update user settings by type
   */
  async updateUserSettingsByType(type: string, settings: any): Promise<void> {
    return this.put<void>(`/user/settings/${type}`, settings);
  }

  /**
   * Change user password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<any> {
    return this.post<any>('/auth/changePassword', {
      currentPassword,
      newPassword,
    });
  }

  /**
   * Get user password policy
   */
  async getUserPasswordPolicy(): Promise<any> {
    return this.get<any>('/noauth/userPasswordPolicy');
  }

  /**
   * Get user by ID (admin only)
   */
  async getUser(userId: string): Promise<User> {
    return this.get<User>(`/user/${userId}`);
  }

  /**
   * Update user profile
   */
  async updateUser(user: Partial<User>): Promise<User> {
    return this.post<User>('/user', user);
  }
}

// Factory function for creating user service instance
export const createUserService = (httpClient: HttpClient): UserService => {
  return new UserService(httpClient);
};