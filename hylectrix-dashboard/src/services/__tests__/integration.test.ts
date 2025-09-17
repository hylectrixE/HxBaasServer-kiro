/**
 * Integration tests for HTTP client and API service
 */

import { describe, it, expect } from 'vitest';
import { HttpClient } from '../httpClient';
import { ThingsBoardApiService } from '../apiService';

describe('HTTP Client and API Service Integration', () => {
  it('should create HTTP client with correct configuration', () => {
    const httpClient = new HttpClient('https://test.thingsboard.io');
    
    expect(httpClient).toBeDefined();
    expect(httpClient.getAxiosInstance()).toBeDefined();
    expect(httpClient.getAxiosInstance().defaults.baseURL).toBe('https://test.thingsboard.io');
  });

  it('should create ThingsBoard API service with HTTP client', () => {
    const httpClient = new HttpClient();
    const apiService = new ThingsBoardApiService(httpClient);
    
    expect(apiService).toBeDefined();
  });

  it('should have all required HTTP methods', () => {
    const httpClient = new HttpClient();
    
    expect(typeof httpClient.get).toBe('function');
    expect(typeof httpClient.post).toBe('function');
    expect(typeof httpClient.put).toBe('function');
    expect(typeof httpClient.delete).toBe('function');
    expect(typeof httpClient.patch).toBe('function');
  });

  it('should have utility methods', () => {
    const httpClient = new HttpClient();
    
    expect(typeof httpClient.getAxiosInstance).toBe('function');
    expect(typeof httpClient.setBaseURL).toBe('function');
    expect(typeof httpClient.setTimeout).toBe('function');
  });

  it('should have ThingsBoard API methods', () => {
    const httpClient = new HttpClient();
    const apiService = new ThingsBoardApiService(httpClient);
    
    expect(typeof apiService.getCurrentUser).toBe('function');
    expect(typeof apiService.checkUserAuthority).toBe('function');
    expect(typeof apiService.getTenant).toBe('function');
    expect(typeof apiService.getCustomer).toBe('function');
    expect(typeof apiService.getEntity).toBe('function');
    expect(typeof apiService.saveEntity).toBe('function');
    expect(typeof apiService.deleteEntity).toBe('function');
    expect(typeof apiService.getEntities).toBe('function');
  });
});