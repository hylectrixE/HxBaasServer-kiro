/**
 * Device service for ThingsBoard device management operations
 */

import { BaseApiService } from './apiService';
import type { PageLink, PageData } from './apiService';
import { HttpClient } from './httpClient';
import type {
  Device,
  DeviceCredentials,
  DeviceService as IDeviceService,
} from '../types/thingsboard';

/**
 * Device service implementation
 */
export class DeviceService extends BaseApiService implements IDeviceService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get devices with pagination
   */
  async getDevices(pageLink: PageLink): Promise<PageData<Device>> {
    return this.getPage<Device>('/tenant/devices', pageLink);
  }

  /**
   * Get devices with pagination (role-aware)
   */
  async getDevicesRoleAware(pageLink: PageLink, user?: any): Promise<PageData<Device>> {
    console.log('DeviceService.getDevicesRoleAware - User:', user);
    console.log('DeviceService.getDevicesRoleAware - User authority:', user?.authority);
    console.log('DeviceService.getDevicesRoleAware - User customerId:', user?.customerId);
    
    // If user is provided and is a customer user, use customer endpoint
    if (user && user.authority === 'CUSTOMER_USER' && user.customerId) {
      console.log(`DeviceService.getDevicesRoleAware - Using customer endpoint: /customer/${user.customerId}/deviceInfos`);
      return this.getPage<Device>(`/customer/${user.customerId}/deviceInfos`, pageLink);
    }
    
    // For tenant admin and sys admin, use tenant device infos endpoint to get customer information
    console.log('DeviceService.getDevicesRoleAware - Using tenant endpoint: /tenant/deviceInfos');
    return this.getPage<Device>('/tenant/deviceInfos', pageLink);
  }

  /**
   * Get device by ID
   */
  async getDevice(deviceId: string): Promise<Device> {
    return this.get<Device>(`/device/${deviceId}`);
  }

  /**
   * Save device (create or update)
   */
  async saveDevice(device: Device): Promise<Device> {
    return this.post<Device>('/device', device);
  }

  /**
   * Delete device by ID
   */
  async deleteDevice(deviceId: string): Promise<void> {
    return this.delete<void>(`/device/${deviceId}`);
  }

  /**
   * Get device credentials
   */
  async getDeviceCredentials(deviceId: string): Promise<DeviceCredentials> {
    return this.get<DeviceCredentials>(`/device/${deviceId}/credentials`);
  }

  /**
   * Update device credentials
   */
  async updateDeviceCredentials(credentials: DeviceCredentials): Promise<DeviceCredentials> {
    return this.post<DeviceCredentials>('/device/credentials', credentials);
  }

  /**
   * Get all device profiles with their IDs and names
   */
  async getDeviceProfiles(): Promise<Array<{ id: string; name: string }>> {
    try {
      // Use the correct endpoint for device profile names
      const entityInfos = await this.get<Array<{ id: { id: string }; name: string }>>('/deviceProfile/names');
      
      // Transform to simple format
      const profiles = entityInfos
        .map(info => ({
          id: info?.id?.id || '',
          name: info?.name || ''
        }))
        .filter(profile => profile.id && profile.name);
      
      if (profiles.length === 0) {
        throw new Error('No valid device profiles found');
      }
      
      return profiles;
    } catch (error) {
      console.error('Failed to fetch device profiles:', error);
      throw error;
    }
  }

  /**
   * Get all device types (device profile names) - deprecated, use getDeviceProfiles instead
   */
  async getDeviceTypes(): Promise<string[]> {
    try {
      const profiles = await this.getDeviceProfiles();
      return profiles.map(profile => profile.name);
    } catch (error) {
      console.error('Failed to fetch device profile names:', error);
      
      // Return some default device types as last resort
      console.warn('Using default device types as fallback');
      return ['default', 'sensor', 'gateway', 'actuator'];
    }
  }

  /**
   * Get devices by type with pagination
   */
  async getDevicesByType(deviceType: string, pageLink: PageLink): Promise<PageData<Device>> {
    const params = { ...this.buildPageParams(pageLink), type: deviceType };
    return this.get<PageData<Device>>('/tenant/devices', { params });
  }

  /**
   * Assign device to customer
   */
  async assignDeviceToCustomer(customerId: string, deviceId: string): Promise<Device> {
    return this.post<Device>(`/customer/${customerId}/device/${deviceId}`);
  }

  /**
   * Unassign device from customer
   */
  async unassignDeviceFromCustomer(deviceId: string): Promise<Device> {
    return this.delete<Device>(`/customer/device/${deviceId}`);
  }

  /**
   * Get customer devices with pagination
   */
  async getCustomerDevices(customerId: string, pageLink: PageLink): Promise<PageData<Device>> {
    return this.getPage<Device>(`/customer/${customerId}/devices`, pageLink);
  }

  /**
   * Get tenant device infos with pagination
   */
  async getTenantDeviceInfos(pageLink: PageLink): Promise<PageData<Device>> {
    return this.getPage<Device>('/tenant/deviceInfos', pageLink);
  }

  /**
   * Get customer device infos with pagination
   */
  async getCustomerDeviceInfos(customerId: string, pageLink: PageLink): Promise<PageData<Device>> {
    return this.getPage<Device>(`/customer/${customerId}/deviceInfos`, pageLink);
  }

  /**
   * Find devices by name
   */
  async findDevicesByName(deviceName: string): Promise<Device[]> {
    const params = { deviceName };
    return this.get<Device[]>('/tenant/devices', { params });
  }

  /**
   * Claim device
   */
  async claimDevice(deviceName: string, claimRequest: any): Promise<Device> {
    return this.post<Device>(`/customer/device/${deviceName}/claim`, claimRequest);
  }

  /**
   * Re-claim device
   */
  async reClaimDevice(deviceName: string): Promise<Device> {
    return this.delete<Device>(`/customer/device/${deviceName}/claim`);
  }

  /**
   * Get device profile info by device ID
   */
  async getDeviceProfileInfo(deviceId: string): Promise<any> {
    return this.get<any>(`/device/${deviceId}/deviceProfileInfo`);
  }

  /**
   * Bulk import devices
   */
  async bulkImportDevices(devices: Device[]): Promise<any> {
    return this.post<any>('/device/bulk_import', devices);
  }

  /**
   * Process devices bulk import
   */
  async processDevicesBulkImport(bulkImportRequest: any): Promise<any> {
    return this.post<any>('/device/bulk_import/process', bulkImportRequest);
  }
}

// Factory function for creating device service instance
export const createDeviceService = (httpClient: HttpClient): DeviceService => {
  return new DeviceService(httpClient);
};