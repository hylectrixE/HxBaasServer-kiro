/**
 * Example usage of the authentication system
 * This file demonstrates how to use the authentication components
 */

import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';
import type { LoginCredentials } from '../types/auth';

// Example: Login flow
export async function exampleLogin() {
  try {
    const credentials: LoginCredentials = {
      username: 'user@example.com',
      password: 'password123'
    };

    console.log('Attempting login...');
    const authResponse = await authService.login(credentials);
    
    console.log('Login successful!');
    console.log('User:', authResponse.user);
    console.log('Token stored:', !!tokenStorage.getToken());
    
    return authResponse;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

// Example: Check authentication status
export function exampleCheckAuth() {
  const isAuthenticated = authService.isAuthenticated();
  const currentUser = authService.getCurrentUser();
  
  console.log('Is authenticated:', isAuthenticated);
  console.log('Current user:', currentUser);
  
  return { isAuthenticated, currentUser };
}

// Example: Logout flow
export async function exampleLogout() {
  try {
    console.log('Logging out...');
    await authService.logout();
    
    console.log('Logout successful!');
    console.log('Token cleared:', !tokenStorage.getToken());
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
}

// Example: Token refresh
export async function exampleRefreshToken() {
  try {
    console.log('Refreshing token...');
    const newToken = await authService.refreshToken();
    
    console.log('Token refreshed successfully!');
    console.log('New token length:', newToken.length);
    
    return newToken;
  } catch (error) {
    console.error('Token refresh failed:', error);
    throw error;
  }
}