/**
 * API-related TypeScript interfaces and types
 */

import type { AxiosRequestConfig } from 'axios';

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = any> {
  data: T;
  status: number;
  message?: string;
}

/**
 * API error interface
 */
export interface ApiError {
  status: number;
  message: string;
  errorCode?: number;
  timestamp: number;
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
 * HTTP client configuration options
 */
export interface HttpClientConfig {
  baseURL?: string;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

/**
 * Request retry configuration
 */
export interface RetryConfig {
  attempts: number;
  delay: number;
  shouldRetry?: (error: any) => boolean;
}