/**
 * Unit tests for HTTP client
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { HttpClient } from '../httpClient';
import { tokenStorage } from '../../utils/tokenStorage';

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      defaults: { baseURL: 'http://localhost:8080', timeout: 30000 },
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      patch: vi.fn(),
    })),
    post: vi.fn(),
  },
}));

// Mock token storage
vi.mock('../../utils/tokenStorage', () => ({
  tokenStorage: {
    getToken: vi.fn(),
    setToken: vi.fn(),
    getRefreshToken: vi.fn(),
    setRefreshToken: vi.fn(),
    clearAll: vi.fn(),
  },
}));

// Mock window.location
Object.defineProperty(window, 'location', {
  value: { href: '' },
  writable: true,
});

describe('HttpClient', () => {
  let httpClient: HttpClient;
  let mockAxiosInstance: any;

  beforeEach(() => {
    vi.clearAllMocks();
    httpClient = new HttpClient();
    mockAxiosInstance = vi.mocked(axios.create)();
  });

  describe('constructor', () => {
    it('should create axios instance with default configuration', () => {
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: 'http://localhost:8080',
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });

    it('should create axios instance with custom baseURL', () => {
      const customBaseURL = 'https://custom.thingsboard.io';
      new HttpClient(customBaseURL);
      
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: customBaseURL,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });

    it('should setup request and response interceptors', () => {
      expect(mockAxiosInstance.interceptors.request.use).toHaveBeenCalled();
      expect(mockAxiosInstance.interceptors.response.use).toHaveBeenCalled();
    });
  });

  describe('HTTP methods', () => {
    beforeEach(() => {
      // Mock successful responses
      mockAxiosInstance.get.mockResolvedValue({ data: { success: true } });
      mockAxiosInstance.post.mockResolvedValue({ data: { created: true } });
      mockAxiosInstance.put.mockResolvedValue({ data: { updated: true } });
      mockAxiosInstance.delete.mockResolvedValue({ data: { deleted: true } });
      mockAxiosInstance.patch.mockResolvedValue({ data: { patched: true } });
    });

    it('should make GET request', async () => {
      const result = await httpClient.get('/test');
      
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/test', undefined);
      expect(result).toEqual({ success: true });
    });

    it('should make POST request', async () => {
      const data = { name: 'test' };
      const result = await httpClient.post('/test', data);
      
      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/test', data, undefined);
      expect(result).toEqual({ created: true });
    });

    it('should make PUT request', async () => {
      const data = { id: 1, name: 'updated' };
      const result = await httpClient.put('/test/1', data);
      
      expect(mockAxiosInstance.put).toHaveBeenCalledWith('/test/1', data, undefined);
      expect(result).toEqual({ updated: true });
    });

    it('should make DELETE request', async () => {
      const result = await httpClient.delete('/test/1');
      
      expect(mockAxiosInstance.delete).toHaveBeenCalledWith('/test/1', undefined);
      expect(result).toEqual({ deleted: true });
    });

    it('should make PATCH request', async () => {
      const data = { name: 'patched' };
      const result = await httpClient.patch('/test/1', data);
      
      expect(mockAxiosInstance.patch).toHaveBeenCalledWith('/test/1', data, undefined);
      expect(result).toEqual({ patched: true });
    });
  });

  describe('request interceptor', () => {
    it('should add authorization header when token exists', () => {
      vi.mocked(tokenStorage.getToken).mockReturnValue('test-token');
      
      // Get the request interceptor function
      const requestInterceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
      const config = { headers: {} };
      
      const result = requestInterceptor(config);
      
      expect(result.headers.Authorization).toBe('Bearer test-token');
    });

    it('should not add authorization header when token does not exist', () => {
      vi.mocked(tokenStorage.getToken).mockReturnValue(null);
      
      const requestInterceptor = mockAxiosInstance.interceptors.request.use.mock.calls[0][0];
      const config = { headers: {} };
      
      const result = requestInterceptor(config);
      
      expect(result.headers.Authorization).toBeUndefined();
    });
  });

  describe('response interceptor', () => {
    let responseInterceptor: any;
    let errorInterceptor: any;

    beforeEach(() => {
      // Get the response interceptors
      const interceptorCall = mockAxiosInstance.interceptors.response.use.mock.calls[0];
      responseInterceptor = interceptorCall[0];
      errorInterceptor = interceptorCall[1];
    });

    it('should pass through successful responses', () => {
      const response = { data: { success: true }, status: 200 };
      const result = responseInterceptor(response);
      
      expect(result).toBe(response);
    });

    it('should handle non-401 errors', async () => {
      const error = {
        response: { status: 500, data: { message: 'Server error' } },
        config: {},
      };

      await expect(errorInterceptor(error)).rejects.toMatchObject({
        status: 500,
        message: 'Server error',
      });
    });
  });

  describe('retry logic', () => {
    it('should retry on network errors', async () => {
      const networkError = new Error('Network Error');
      mockAxiosInstance.get
        .mockRejectedValueOnce(networkError)
        .mockRejectedValueOnce(networkError)
        .mockResolvedValue({ data: { success: true } });

      const result = await httpClient.get('/test');
      
      expect(mockAxiosInstance.get).toHaveBeenCalledTimes(3);
      expect(result).toEqual({ success: true });
    });

    it('should retry on 5xx server errors', async () => {
      const serverError = { response: { status: 500 } };
      mockAxiosInstance.get
        .mockRejectedValueOnce(serverError)
        .mockResolvedValue({ data: { success: true } });

      const result = await httpClient.get('/test');
      
      expect(mockAxiosInstance.get).toHaveBeenCalledTimes(2);
      expect(result).toEqual({ success: true });
    });

    it('should not retry on 4xx client errors', async () => {
      const clientError = { 
        response: { 
          status: 400,
          data: { message: 'Bad Request' }
        } 
      };
      mockAxiosInstance.get.mockRejectedValue(clientError);

      await expect(httpClient.get('/test')).rejects.toMatchObject({
        status: 400,
      });
      
      expect(mockAxiosInstance.get).toHaveBeenCalledTimes(1);
    });

    it('should stop retrying after max attempts', async () => {
      const networkError = new Error('Network Error');
      mockAxiosInstance.get.mockRejectedValue(networkError);

      await expect(httpClient.get('/test')).rejects.toThrow('Network Error');
      
      expect(mockAxiosInstance.get).toHaveBeenCalledTimes(4); // Initial + 3 retries
    });
  });

  describe('utility methods', () => {
    it('should return axios instance', () => {
      const instance = httpClient.getAxiosInstance();
      expect(instance).toBe(mockAxiosInstance);
    });

    it('should set base URL', () => {
      const newBaseURL = 'https://new.thingsboard.io';
      httpClient.setBaseURL(newBaseURL);
      
      expect(mockAxiosInstance.defaults.baseURL).toBe(newBaseURL);
    });

    it('should set timeout', () => {
      const newTimeout = 60000;
      httpClient.setTimeout(newTimeout);
      
      expect(mockAxiosInstance.defaults.timeout).toBe(newTimeout);
    });
  });
});