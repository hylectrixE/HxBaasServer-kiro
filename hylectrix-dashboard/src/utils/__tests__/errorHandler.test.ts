/**
 * Tests for error handling utilities
 */

import { describe, it, expect } from 'vitest';
import { AxiosError } from 'axios';
import {
  normalizeError,
  getErrorMessage,
  isErrorType,
  isPermissionError,
  isAuthError,
  isNetworkError,
  createRetryHandler,
} from '../errorHandler';

describe('errorHandler', () => {
  describe('normalizeError', () => {
    it('should handle Axios 403 errors', () => {
      const axiosError = new AxiosError('Forbidden');
      axiosError.response = {
        status: 403,
        statusText: 'Forbidden',
        data: {},
        headers: {},
        config: {} as any,
      };

      const result = normalizeError(axiosError);
      
      expect(result.type).toBe('permission');
      expect(result.code).toBe(403);
      expect(result.message).toContain('Access denied');
    });

    it('should handle Axios 401 errors', () => {
      const axiosError = new AxiosError('Unauthorized');
      axiosError.response = {
        status: 401,
        statusText: 'Unauthorized',
        data: {},
        headers: {},
        config: {} as any,
      };

      const result = normalizeError(axiosError);
      
      expect(result.type).toBe('auth');
      expect(result.code).toBe(401);
      expect(result.message).toContain('Authentication required');
    });

    it('should handle network errors', () => {
      const axiosError = new AxiosError('Network Error');
      // No response indicates network error
      axiosError.response = undefined;

      const result = normalizeError(axiosError);
      
      expect(result.type).toBe('network');
      expect(result.code).toBe('NETWORK_ERROR');
      expect(result.message).toContain('Network error');
    });

    it('should handle 500 server errors', () => {
      const axiosError = new AxiosError('Internal Server Error');
      axiosError.response = {
        status: 500,
        statusText: 'Internal Server Error',
        data: {},
        headers: {},
        config: {} as any,
      };

      const result = normalizeError(axiosError);
      
      expect(result.type).toBe('server');
      expect(result.code).toBe(500);
      expect(result.message).toContain('Server error');
    });

    it('should handle validation errors', () => {
      const axiosError = new AxiosError('Validation Error');
      axiosError.response = {
        status: 422,
        statusText: 'Unprocessable Entity',
        data: { message: 'Invalid email format' },
        headers: {},
        config: {} as any,
      };

      const result = normalizeError(axiosError);
      
      expect(result.type).toBe('validation');
      expect(result.code).toBe(422);
      expect(result.message).toBe('Invalid email format');
    });

    it('should handle standard Error objects', () => {
      const error = new Error('Something went wrong');
      const result = normalizeError(error);
      
      expect(result.type).toBe('unknown');
      expect(result.message).toBe('Something went wrong');
      expect(result.originalError).toBe(error);
    });

    it('should handle string errors', () => {
      const result = normalizeError('String error message');
      
      expect(result.type).toBe('unknown');
      expect(result.message).toBe('String error message');
    });

    it('should handle unknown error types', () => {
      const result = normalizeError({ weird: 'object' });
      
      expect(result.type).toBe('unknown');
      expect(result.message).toBe('An unexpected error occurred');
    });
  });

  describe('getErrorMessage', () => {
    it('should extract message from various error types', () => {
      expect(getErrorMessage(new Error('Test error'))).toBe('Test error');
      expect(getErrorMessage('String error')).toBe('String error');
      expect(getErrorMessage(null)).toBe('An unexpected error occurred');
    });
  });

  describe('error type checkers', () => {
    it('should correctly identify permission errors', () => {
      const axiosError = new AxiosError('Forbidden');
      axiosError.response = {
        status: 403,
        statusText: 'Forbidden',
        data: {},
        headers: {},
        config: {} as any,
      };

      expect(isPermissionError(axiosError)).toBe(true);
      expect(isAuthError(axiosError)).toBe(false);
      expect(isNetworkError(axiosError)).toBe(false);
    });

    it('should correctly identify auth errors', () => {
      const axiosError = new AxiosError('Unauthorized');
      axiosError.response = {
        status: 401,
        statusText: 'Unauthorized',
        data: {},
        headers: {},
        config: {} as any,
      };

      expect(isAuthError(axiosError)).toBe(true);
      expect(isPermissionError(axiosError)).toBe(false);
      expect(isNetworkError(axiosError)).toBe(false);
    });

    it('should correctly identify network errors', () => {
      const axiosError = new AxiosError('Network Error');
      axiosError.response = undefined;

      expect(isNetworkError(axiosError)).toBe(true);
      expect(isAuthError(axiosError)).toBe(false);
      expect(isPermissionError(axiosError)).toBe(false);
    });
  });

  describe('createRetryHandler', () => {
    it('should retry failed operations', async () => {
      let attempts = 0;
      const operation = async () => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Temporary failure');
        }
        return 'success';
      };

      const retryHandler = createRetryHandler(operation, 3, 10);
      const result = await retryHandler();
      
      expect(result).toBe('success');
      expect(attempts).toBe(3);
    });

    it('should not retry auth errors', async () => {
      let attempts = 0;
      const operation = async () => {
        attempts++;
        const axiosError = new AxiosError('Unauthorized');
        axiosError.response = {
          status: 401,
          statusText: 'Unauthorized',
          data: {},
          headers: {},
          config: {} as any,
        };
        throw axiosError;
      };

      const retryHandler = createRetryHandler(operation, 3, 10);
      
      await expect(retryHandler()).rejects.toThrow();
      expect(attempts).toBe(1); // Should not retry
    });

    it('should not retry permission errors', async () => {
      let attempts = 0;
      const operation = async () => {
        attempts++;
        const axiosError = new AxiosError('Forbidden');
        axiosError.response = {
          status: 403,
          statusText: 'Forbidden',
          data: {},
          headers: {},
          config: {} as any,
        };
        throw axiosError;
      };

      const retryHandler = createRetryHandler(operation, 3, 10);
      
      await expect(retryHandler()).rejects.toThrow();
      expect(attempts).toBe(1); // Should not retry
    });

    it('should throw last error after max retries', async () => {
      let attempts = 0;
      const operation = async () => {
        attempts++;
        throw new Error(`Attempt ${attempts} failed`);
      };

      const retryHandler = createRetryHandler(operation, 2, 10);
      
      await expect(retryHandler()).rejects.toThrow('Attempt 2 failed');
      expect(attempts).toBe(2);
    });
  });

  describe('isErrorType', () => {
    it('should correctly identify error types', () => {
      const networkError = new AxiosError('Network Error');
      networkError.response = undefined;

      expect(isErrorType(networkError, 'network')).toBe(true);
      expect(isErrorType(networkError, 'auth')).toBe(false);
      expect(isErrorType(new Error('Generic error'), 'unknown')).toBe(true);
    });
  });
});