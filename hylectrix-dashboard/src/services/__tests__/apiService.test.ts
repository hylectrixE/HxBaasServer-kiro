/**
 * Unit tests for API service
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BaseApiService, ThingsBoardApiService } from '../apiService';
import type { PageLink } from '../apiService';
import { HttpClient } from '../httpClient';

// Mock HttpClient
const mockHttpClient = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  patch: vi.fn(),
} as unknown as HttpClient;

describe('BaseApiService', () => {
  let apiService: BaseApiService;

  beforeEach(() => {
    vi.clearAllMocks();
    apiService = new BaseApiService(mockHttpClient, '/api/v1');
  });

  describe('URL building', () => {
    it('should build URL with base endpoint', async () => {
      vi.mocked(mockHttpClient.get).mockResolvedValue({ success: true });
      
      await apiService.get('devices');
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', undefined);
    });

    it('should handle leading slash in path', async () => {
      vi.mocked(mockHttpClient.get).mockResolvedValue({ success: true });
      
      await apiService.get('/devices');
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', undefined);
    });

    it('should handle trailing slash in base endpoint', async () => {
      const serviceWithTrailingSlash = new BaseApiService(mockHttpClient, '/api/v1/');
      vi.mocked(mockHttpClient.get).mockResolvedValue({ success: true });
      
      await serviceWithTrailingSlash.get('devices');
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', undefined);
    });

    it('should work without base endpoint', async () => {
      const serviceWithoutBase = new BaseApiService(mockHttpClient, '');
      vi.mocked(mockHttpClient.get).mockResolvedValue({ success: true });
      
      await serviceWithoutBase.get('devices');
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('devices', undefined);
    });
  });

  describe('HTTP methods', () => {
    beforeEach(() => {
      vi.mocked(mockHttpClient.get).mockResolvedValue({ data: 'get-result' });
      vi.mocked(mockHttpClient.post).mockResolvedValue({ data: 'post-result' });
      vi.mocked(mockHttpClient.put).mockResolvedValue({ data: 'put-result' });
      vi.mocked(mockHttpClient.delete).mockResolvedValue({ data: 'delete-result' });
      vi.mocked(mockHttpClient.patch).mockResolvedValue({ data: 'patch-result' });
    });

    it('should make GET request', async () => {
      const result = await apiService.get('devices');
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', undefined);
      expect(result).toEqual({ data: 'get-result' });
    });

    it('should make POST request', async () => {
      const data = { name: 'test-device' };
      const result = await apiService.post('devices', data);
      
      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/v1/devices', data, undefined);
      expect(result).toEqual({ data: 'post-result' });
    });

    it('should make PUT request', async () => {
      const data = { id: '1', name: 'updated-device' };
      const result = await apiService.put('devices/1', data);
      
      expect(mockHttpClient.put).toHaveBeenCalledWith('/api/v1/devices/1', data, undefined);
      expect(result).toEqual({ data: 'put-result' });
    });

    it('should make DELETE request', async () => {
      const result = await apiService.delete('devices/1');
      
      expect(mockHttpClient.delete).toHaveBeenCalledWith('/api/v1/devices/1', undefined);
      expect(result).toEqual({ data: 'delete-result' });
    });

    it('should make PATCH request', async () => {
      const data = { name: 'patched-device' };
      const result = await apiService.patch('devices/1', data);
      
      expect(mockHttpClient.patch).toHaveBeenCalledWith('/api/v1/devices/1', data, undefined);
      expect(result).toEqual({ data: 'patch-result' });
    });
  });

  describe('pagination', () => {
    it('should build page parameters correctly', async () => {
      const pageLink: PageLink = {
        page: 0,
        pageSize: 20,
        sortProperty: 'name',
        sortOrder: 'ASC',
        textSearch: 'test',
      };

      const mockResponse = {
        data: [{ id: '1', name: 'device1' }],
        totalPages: 1,
        totalElements: 1,
        hasNext: false,
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const result = await apiService.getPage('devices', pageLink);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', {
        params: {
          page: '0',
          pageSize: '20',
          sortProperty: 'name',
          sortOrder: 'ASC',
          textSearch: 'test',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should build minimal page parameters', async () => {
      const pageLink: PageLink = {
        page: 1,
        pageSize: 10,
      };

      const mockResponse = {
        data: [],
        totalPages: 0,
        totalElements: 0,
        hasNext: false,
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      await apiService.getPage('devices', pageLink);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', {
        params: {
          page: '1',
          pageSize: '10',
        },
      });
    });

    it('should merge additional config params', async () => {
      const pageLink: PageLink = {
        page: 0,
        pageSize: 10,
      };

      const config = {
        params: { customParam: 'value' },
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue({ data: [] });

      await apiService.getPage('devices', pageLink, config);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/devices', {
        params: {
          page: '0',
          pageSize: '10',
          customParam: 'value',
        },
      });
    });
  });

  describe('error handling', () => {
    it('should handle API errors', async () => {
      const apiError = {
        status: 404,
        message: 'Not found',
        timestamp: Date.now(),
      };

      vi.mocked(mockHttpClient.get).mockRejectedValue(apiError);

      await expect(apiService.get('devices/invalid')).rejects.toEqual(apiError);
    });

    it('should handle generic errors', async () => {
      const genericError = new Error('Network error');
      vi.mocked(mockHttpClient.get).mockRejectedValue(genericError);

      await expect(apiService.get('devices')).rejects.toMatchObject({
        status: 0,
        message: 'Network error',
      });
    });

    it('should handle unknown errors', async () => {
      vi.mocked(mockHttpClient.get).mockRejectedValue('Unknown error');

      await expect(apiService.get('devices')).rejects.toMatchObject({
        status: 0,
        message: 'An unexpected error occurred',
      });
    });
  });
});

describe('ThingsBoardApiService', () => {
  let tbApiService: ThingsBoardApiService;

  beforeEach(() => {
    vi.clearAllMocks();
    tbApiService = new ThingsBoardApiService(mockHttpClient);
  });

  describe('constructor', () => {
    it('should set correct base endpoint', async () => {
      vi.mocked(mockHttpClient.get).mockResolvedValue({ user: 'test' });
      
      await tbApiService.getCurrentUser();
      
      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/auth/user', undefined);
    });
  });

  describe('user operations', () => {
    it('should get current user', async () => {
      const mockUser = { id: '1', email: 'test@example.com' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockUser);

      const result = await tbApiService.getCurrentUser();

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/auth/user', undefined);
      expect(result).toEqual(mockUser);
    });

    it('should check user authority - success', async () => {
      const mockUser = { authority: 'TENANT_ADMIN' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockUser);

      const result = await tbApiService.checkUserAuthority('TENANT_ADMIN');

      expect(result).toBe(true);
    });

    it('should check user authority - failure', async () => {
      const mockUser = { authority: 'CUSTOMER_USER' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockUser);

      const result = await tbApiService.checkUserAuthority('TENANT_ADMIN');

      expect(result).toBe(false);
    });

    it('should check user authority - error handling', async () => {
      vi.mocked(mockHttpClient.get).mockRejectedValue(new Error('Unauthorized'));

      const result = await tbApiService.checkUserAuthority('TENANT_ADMIN');

      expect(result).toBe(false);
    });
  });

  describe('tenant and customer operations', () => {
    it('should get tenant', async () => {
      const mockTenant = { id: 'tenant-1', name: 'Test Tenant' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockTenant);

      const result = await tbApiService.getTenant('tenant-1');

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/tenant/tenant-1', undefined);
      expect(result).toEqual(mockTenant);
    });

    it('should get customer', async () => {
      const mockCustomer = { id: 'customer-1', name: 'Test Customer' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockCustomer);

      const result = await tbApiService.getCustomer('customer-1');

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/customer/customer-1', undefined);
      expect(result).toEqual(mockCustomer);
    });
  });

  describe('generic entity operations', () => {
    it('should get entity', async () => {
      const mockDevice = { id: 'device-1', name: 'Test Device' };
      vi.mocked(mockHttpClient.get).mockResolvedValue(mockDevice);

      const result = await tbApiService.getEntity('device', 'device-1');

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/device/device-1', undefined);
      expect(result).toEqual(mockDevice);
    });

    it('should save entity', async () => {
      const mockDevice = { name: 'New Device', type: 'default' };
      const savedDevice = { id: 'device-1', ...mockDevice };
      vi.mocked(mockHttpClient.post).mockResolvedValue(savedDevice);

      const result = await tbApiService.saveEntity('device', mockDevice);

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/device', mockDevice, undefined);
      expect(result).toEqual(savedDevice);
    });

    it('should delete entity', async () => {
      vi.mocked(mockHttpClient.delete).mockResolvedValue(undefined);

      await tbApiService.deleteEntity('device', 'device-1');

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/api/device/device-1', undefined);
    });

    it('should get entities with pagination', async () => {
      const pageLink: PageLink = { page: 0, pageSize: 10 };
      const mockResponse = {
        data: [{ id: 'device-1', name: 'Device 1' }],
        totalPages: 1,
        totalElements: 1,
        hasNext: false,
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const result = await tbApiService.getEntities('device', pageLink);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/device', {
        params: {
          page: '0',
          pageSize: '10',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should get entities with additional parameters', async () => {
      const pageLink: PageLink = { page: 0, pageSize: 10 };
      const additionalParams = { type: 'sensor' };
      const mockResponse = { data: [], totalPages: 0, totalElements: 0, hasNext: false };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      await tbApiService.getEntities('device', pageLink, additionalParams);

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/device', {
        params: {
          page: '0',
          pageSize: '10',
          type: 'sensor',
        },
      });
    });
  });
});