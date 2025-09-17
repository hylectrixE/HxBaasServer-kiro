/**
 * Global error handling utilities
 */

import { AxiosError } from 'axios';

export interface AppError {
  message: string;
  code?: string | number;
  type: 'network' | 'auth' | 'permission' | 'validation' | 'server' | 'unknown';
  originalError?: Error;
}

/**
 * Convert various error types to a standardized AppError
 */
export function normalizeError(error: unknown): AppError {
  // Handle Axios errors
  if (error instanceof AxiosError) {
    return handleAxiosError(error);
  }

  // Handle standard Error objects
  if (error instanceof Error) {
    return {
      message: error.message,
      type: 'unknown',
      originalError: error,
    };
  }

  // Handle string errors
  if (typeof error === 'string') {
    return {
      message: error,
      type: 'unknown',
    };
  }

  // Handle unknown error types
  return {
    message: 'An unexpected error occurred',
    type: 'unknown',
  };
}

/**
 * Handle Axios HTTP errors
 */
function handleAxiosError(error: AxiosError): AppError {
  const status = error.response?.status;
  const statusText = error.response?.statusText;
  const data = error.response?.data as any;

  // Network errors (no response)
  if (!error.response) {
    return {
      message: 'Network error. Please check your internet connection.',
      type: 'network',
      code: 'NETWORK_ERROR',
      originalError: error,
    };
  }

  // Handle specific HTTP status codes
  switch (status) {
    case 401:
      return {
        message: 'Authentication required. Please log in again.',
        type: 'auth',
        code: status,
        originalError: error,
      };

    case 403:
      return {
        message: 'Access denied. You don\'t have permission to perform this action.',
        type: 'permission',
        code: status,
        originalError: error,
      };

    case 404:
      return {
        message: 'The requested resource was not found.',
        type: 'server',
        code: status,
        originalError: error,
      };

    case 422:
      return {
        message: data?.message || 'Invalid data provided.',
        type: 'validation',
        code: status,
        originalError: error,
      };

    case 429:
      return {
        message: 'Too many requests. Please try again later.',
        type: 'server',
        code: status,
        originalError: error,
      };

    case 500:
    case 502:
    case 503:
    case 504:
      return {
        message: 'Server error. Please try again later.',
        type: 'server',
        code: status,
        originalError: error,
      };

    default:
      return {
        message: data?.message || statusText || `HTTP Error ${status}`,
        type: 'server',
        code: status,
        originalError: error,
      };
  }
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: unknown): string {
  const appError = normalizeError(error);
  return appError.message;
}

/**
 * Check if error is a specific type
 */
export function isErrorType(error: unknown, type: AppError['type']): boolean {
  const appError = normalizeError(error);
  return appError.type === type;
}

/**
 * Check if error is a permission error (403)
 */
export function isPermissionError(error: unknown): boolean {
  return isErrorType(error, 'permission');
}

/**
 * Check if error is an authentication error (401)
 */
export function isAuthError(error: unknown): boolean {
  return isErrorType(error, 'auth');
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  return isErrorType(error, 'network');
}

/**
 * Log error for debugging/monitoring
 */
export function logError(error: unknown, context?: string): void {
  const appError = normalizeError(error);
  
  const logData = {
    message: appError.message,
    type: appError.type,
    code: appError.code,
    context,
    timestamp: new Date().toISOString(),
    originalError: appError.originalError,
  };

  // In development, log to console
  if (process.env.NODE_ENV === 'development') {
    console.error('Application Error:', logData);
  }

  // In production, you might want to send to a logging service
  // Example: sendToLoggingService(logData);
}

/**
 * Create a retry function for failed operations
 */
export function createRetryHandler<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): () => Promise<T> {
  return async () => {
    let lastError: unknown;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        // Don't retry on auth or permission errors
        if (isAuthError(error) || isPermissionError(error)) {
          throw error;
        }
        
        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          break;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }
    
    throw lastError;
  };
}