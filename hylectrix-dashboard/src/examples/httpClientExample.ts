/**
 * Example usage of HTTP client and API service layer
 */

import { httpClient, apiService } from '../services';
import type { PageLink } from '../services/apiService';

/**
 * Example: Basic HTTP client usage
 */
export async function basicHttpClientExample() {
  try {
    // GET request
    const devices = await httpClient.get('/api/tenant/devices');
    console.log('Devices:', devices);

    // POST request
    const newDevice = {
      name: 'Temperature Sensor',
      type: 'default',
    };
    const createdDevice = await httpClient.post<{ id: string }>('/api/device', newDevice);
    console.log('Created device:', createdDevice);

    // PUT request
    const updatedDevice = await httpClient.put(`/api/device/${createdDevice.id}`, {
      ...createdDevice,
      label: 'Updated sensor',
    });
    console.log('Updated device:', updatedDevice);

    // DELETE request
    await httpClient.delete(`/api/device/${createdDevice.id}`);
    console.log('Device deleted');

  } catch (error) {
    console.error('HTTP client error:', error);
  }
}

/**
 * Example: ThingsBoard API service usage
 */
export async function thingsBoardApiServiceExample() {
  try {
    // Get current user
    const currentUser = await apiService.getCurrentUser();
    console.log('Current user:', currentUser);

    // Check user authority
    const isTenantAdmin = await apiService.checkUserAuthority('TENANT_ADMIN');
    console.log('Is tenant admin:', isTenantAdmin);

    // Get devices with pagination
    const pageLink: PageLink = {
      page: 0,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
      textSearch: 'sensor',
    };

    const devicesPage = await apiService.getEntities('device', pageLink);
    console.log('Devices page:', devicesPage);

    // Generic entity operations
    const device = await apiService.getEntity('device', 'device-id');
    console.log('Device:', device);

    const savedDevice = await apiService.saveEntity('device', {
      name: 'New Device',
      type: 'default',
    });
    console.log('Saved device:', savedDevice);

  } catch (error) {
    console.error('API service error:', error);
  }
}

/**
 * Example: Custom HTTP client configuration
 */
export async function customHttpClientExample() {
  // Create custom HTTP client with different base URL
  const { HttpClient } = await import('../services/httpClient');
  const customClient = new HttpClient('https://custom.thingsboard.io');
  
  // Set custom timeout
  customClient.setTimeout(60000);
  
  // Set custom base URL
  customClient.setBaseURL('https://another.thingsboard.io');
  
  return customClient;
}

/**
 * Example: Error handling
 */
export async function errorHandlingExample() {
  try {
    // This will trigger retry logic for network errors
    await httpClient.get('/api/nonexistent-endpoint');
  } catch (error) {
    console.error('Handled error:', error);
    // Error will be formatted as ApiError with status, message, timestamp
  }
}

/**
 * Example: Pagination helper
 */
export function createPageLink(
  page: number = 0,
  pageSize: number = 20,
  sortProperty?: string,
  sortOrder: 'ASC' | 'DESC' = 'ASC',
  textSearch?: string
): PageLink {
  return {
    page,
    pageSize,
    sortProperty,
    sortOrder,
    textSearch,
  };
}

/**
 * Example: Batch operations
 */
export async function batchOperationsExample() {
  try {
    // Parallel requests
    const [user, devices, alarms] = await Promise.all([
      apiService.getCurrentUser(),
      apiService.getEntities('device', createPageLink(0, 5)),
      apiService.getEntities('alarm', createPageLink(0, 10)),
    ]);

    console.log('Batch results:', { user, devices, alarms });
  } catch (error) {
    console.error('Batch operation error:', error);
  }
}