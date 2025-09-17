/**
 * Debug utility to test different API endpoints for customer users
 */

import { HttpClient } from '../services/httpClient';

export class ApiEndpointDebugger {
  private httpClient: HttpClient;
  
  constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  /**
   * Test various asset endpoints to find the correct one for customer users
   */
  async testAssetEndpoints(user: any) {
    const endpoints = [
      `/api/customer/${user.customerId}/assets`, // Correct customer endpoint with ID
      '/api/customer/assets',  // Incorrect - missing customer ID
      '/api/tenant/assets',    // For tenant/sys admin
      '/api/assets',           // Generic endpoint
      '/api/auth/user/assets', // User-specific endpoint
      '/api/user/assets'       // Alternative user endpoint
    ];

    console.log('Testing asset endpoints for user:', user);
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        const response = await this.httpClient.get(endpoint, {
          params: { page: 0, pageSize: 1 }
        });
        console.log(`✅ SUCCESS: ${endpoint}`, response);
        return endpoint;
      } catch (error: any) {
        console.log(`❌ FAILED: ${endpoint}`, error.response?.status, error.message);
      }
    }
    
    return null;
  }

  /**
   * Test various dashboard endpoints to find the correct one for customer users
   */
  async testDashboardEndpoints(user: any) {
    const endpoints = [
      `/api/customer/${user.customerId}/dashboards`, // Correct customer endpoint with ID
      '/api/customer/dashboards', // Incorrect - missing customer ID
      '/api/tenant/dashboards',   // For tenant/sys admin
      '/api/dashboards',          // Generic endpoint
      '/api/auth/user/dashboards', // User-specific endpoint
      '/api/user/dashboards'      // Alternative user endpoint
    ];

    console.log('Testing dashboard endpoints for user:', user);
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        const response = await this.httpClient.get(endpoint, {
          params: { page: 0, pageSize: 1 }
        });
        console.log(`✅ SUCCESS: ${endpoint}`, response);
        return endpoint;
      } catch (error: any) {
        console.log(`❌ FAILED: ${endpoint}`, error.response?.status, error.message);
      }
    }
    
    return null;
  }

  /**
   * Test device endpoints
   */
  async testDeviceEndpoints(user: any) {
    const endpoints = [
      `/api/customer/${user.customerId}/devices`, // Correct customer endpoint with ID
      '/api/customer/devices',    // Incorrect - missing customer ID
      '/api/tenant/devices',      // For tenant/sys admin
      '/api/devices',             // Generic endpoint
      '/api/auth/user/devices',   // User-specific endpoint
      '/api/user/devices'         // Alternative user endpoint
    ];

    console.log('Testing device endpoints for user:', user);
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        const response = await this.httpClient.get(endpoint, {
          params: { page: 0, pageSize: 1 }
        });
        console.log(`✅ SUCCESS: ${endpoint}`, response);
        return endpoint;
      } catch (error: any) {
        console.log(`❌ FAILED: ${endpoint}`, error.response?.status, error.message);
      }
    }
    
    return null;
  }

  /**
   * Get user info to understand the current user context
   */
  async getCurrentUserInfo() {
    try {
      const user = await this.httpClient.get('/api/auth/user');
      console.log('Current user info from server:', user);
      return user;
    } catch (error) {
      console.error('Failed to get user info:', error);
      return null;
    }
  }

  /**
   * Test if we can get current user's customer info
   */
  async getCurrentCustomerInfo() {
    try {
      const customer = await this.httpClient.get('/api/customer');
      console.log('Current customer info:', customer);
      return customer;
    } catch (error) {
      console.error('Failed to get customer info:', error);
      return null;
    }
  }

  /**
   * Test alarm endpoints
   */
  async testAlarmEndpoints(user: any) {
    const endpoints = [
      `/api/alarm/CUSTOMER/${user.customerId}`, // Correct customer alarm endpoint
      '/api/alarm/customer',      // Incorrect format
      '/api/customer/alarms',     // Alternative format
      '/api/alarm/TENANT',        // For tenant/sys admin
      '/api/alarms',              // Generic endpoint
      '/api/auth/user/alarms',    // User-specific endpoint
      '/api/user/alarms'          // Alternative user endpoint
    ];

    console.log('Testing alarm endpoints for user:', user);
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        const response = await this.httpClient.get(endpoint, {
          params: { page: 0, pageSize: 1 }
        });
        console.log(`✅ SUCCESS: ${endpoint}`, response);
        return endpoint;
      } catch (error: any) {
        console.log(`❌ FAILED: ${endpoint}`, error.response?.status, error.message);
      }
    }
    
    return null;
  }
}