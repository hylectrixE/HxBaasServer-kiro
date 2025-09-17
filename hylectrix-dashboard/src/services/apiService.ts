/**
 * Generic API service class with CRUD operations
 */

import type { AxiosRequestConfig } from 'axios';
import { HttpClient } from './httpClient';
import type { ApiError } from '../types/api';

/**
 * Generic API service interface
 */
export interface ApiService {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
  put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
}

/**
 * Pagination parameters for API requests
 */
export interface PageLink {
  page: number;
  pageSize: number;
  sortProperty?: string;
  sortOrder?: 'ASC' | 'DESC';
  textSearch?: string;
}

/**
 * Paginated response data
 */
export interface PageData<T> {
  data: T[];
  totalPages: number;
  totalElements: number;
  hasNext: boolean;
}

/**
 * Generic API service class implementation
 */
export class BaseApiService implements ApiService {
  protected httpClient: HttpClient;
  protected baseEndpoint: string;

  constructor(httpClient: HttpClient, baseEndpoint: string = '') {
    this.httpClient = httpClient;
    this.baseEndpoint = baseEndpoint;
  }

  /**
   * Build URL with base endpoint
   */
  protected buildUrl(path: string): string {
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    const cleanEndpoint = this.baseEndpoint.endsWith('/') 
      ? this.baseEndpoint.slice(0, -1) 
      : this.baseEndpoint;
    
    return cleanEndpoint ? `${cleanEndpoint}/${cleanPath}` : cleanPath;
  }

  /**
   * Build query parameters for pagination
   */
  protected buildPageParams(pageLink: PageLink): Record<string, string> {
    const params: Record<string, string> = {
      page: pageLink.page.toString(),
      pageSize: pageLink.pageSize.toString(),
    };

    if (pageLink.sortProperty) {
      params.sortProperty = pageLink.sortProperty;
    }

    if (pageLink.sortOrder) {
      params.sortOrder = pageLink.sortOrder;
    }

    if (pageLink.textSearch) {
      params.textSearch = pageLink.textSearch;
    }

    return params;
  }

  /**
   * GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      return await this.httpClient.get<T>(this.buildUrl(url), config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      return await this.httpClient.post<T>(this.buildUrl(url), data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      return await this.httpClient.put<T>(this.buildUrl(url), data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      return await this.httpClient.delete<T>(this.buildUrl(url), config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * PATCH request
   */
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      return await this.httpClient.patch<T>(this.buildUrl(url), data, config);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * GET request with pagination
   */
  async getPage<T>(url: string, pageLink: PageLink, config?: AxiosRequestConfig): Promise<PageData<T>> {
    try {
      const params = this.buildPageParams(pageLink);
      const requestConfig = {
        ...config,
        params: { ...params, ...config?.params },
      };

      const response = await this.httpClient.get<PageData<T>>(this.buildUrl(url), requestConfig);
      return response;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle and format errors
   */
  protected handleError(error: any): ApiError {
    if (error && typeof error === 'object' && 'status' in error) {
      return error as ApiError;
    }

    return {
      status: 0,
      message: error?.message || 'An unexpected error occurred',
      timestamp: Date.now(),
    };
  }
}

/**
 * ThingsBoard-specific API service
 */
export class ThingsBoardApiService extends BaseApiService {
  constructor(httpClientInstance: HttpClient) {
    super(httpClientInstance, '/api');
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<any> {
    return this.get('/auth/user');
  }

  /**
   * Check if user has specific authority
   */
  async checkUserAuthority(authority: string): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return user.authority === authority;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get tenant information
   */
  async getTenant(tenantId: string): Promise<any> {
    return this.get(`/tenant/${tenantId}`);
  }

  /**
   * Get customer information
   */
  async getCustomer(customerId: string): Promise<any> {
    return this.get(`/customer/${customerId}`);
  }

  /**
   * Generic entity operations
   */
  async getEntity<T>(entityType: string, entityId: string): Promise<T> {
    return this.get(`/${entityType}/${entityId}`);
  }

  async saveEntity<T>(entityType: string, entity: T): Promise<T> {
    return this.post(`/${entityType}`, entity);
  }

  async deleteEntity(entityType: string, entityId: string): Promise<void> {
    return this.delete(`/${entityType}/${entityId}`);
  }

  /**
   * Get entities with pagination
   */
  async getEntities<T>(
    entityType: string, 
    pageLink: PageLink, 
    additionalParams?: Record<string, string>
  ): Promise<PageData<T>> {
    const params = { ...this.buildPageParams(pageLink), ...additionalParams };
    return this.get(`/${entityType}`, { params });
  }
}

// Factory functions for creating service instances
export const createThingsBoardApiService = (httpClient: HttpClient): ThingsBoardApiService => {
  return new ThingsBoardApiService(httpClient);
};

export const createBaseApiService = (httpClient: HttpClient, baseEndpoint?: string): BaseApiService => {
  return new BaseApiService(httpClient, baseEndpoint);
};