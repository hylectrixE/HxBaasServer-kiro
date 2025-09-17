/**
 * Network detection and offline handling utilities
 */

import { useState, useEffect, useCallback } from 'react';

export interface NetworkStatus {
  isOnline: boolean;
  isSlowConnection: boolean;
  connectionType?: string;
}

/**
 * Hook for detecting network status
 */
export function useNetworkStatus(): NetworkStatus {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const [connectionType, setConnectionType] = useState<string>();

  const updateNetworkStatus = useCallback(() => {
    setIsOnline(navigator.onLine);
    
    // Check connection type if available
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      setConnectionType(connection.effectiveType);
      setIsSlowConnection(connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g');
    }
  }, []);

  useEffect(() => {
    updateNetworkStatus();

    const handleOnline = () => {
      setIsOnline(true);
      updateNetworkStatus();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleConnectionChange = () => {
      updateNetworkStatus();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes if supported
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      connection.addEventListener('change', handleConnectionChange);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      
      if (connection) {
        connection.removeEventListener('change', handleConnectionChange);
      }
    };
  }, [updateNetworkStatus]);

  return {
    isOnline,
    isSlowConnection,
    connectionType,
  };
}

/**
 * Hook for detecting when the app comes back online
 */
export function useOnlineRecovery(callback: () => void) {
  const { isOnline } = useNetworkStatus();
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (wasOffline) {
      // App came back online
      setWasOffline(false);
      callback();
    }
  }, [isOnline, wasOffline, callback]);
}

/**
 * Create a network-aware fetch wrapper
 */
export function createNetworkAwareFetch<T>(
  fetchFn: () => Promise<T>,
  options: {
    retryOnReconnect?: boolean;
    showOfflineMessage?: boolean;
  } = {}
): () => Promise<T> {
  return async () => {
    if (!navigator.onLine && options.showOfflineMessage) {
      throw new Error('You are currently offline. Please check your internet connection.');
    }

    try {
      return await fetchFn();
    } catch (error) {
      // If it's a network error and we're offline, provide a better message
      if (!navigator.onLine) {
        throw new Error('Network request failed. You appear to be offline.');
      }
      
      throw error;
    }
  };
}

/**
 * Utility to check if a request should be retried based on network status
 */
export function shouldRetryRequest(error: unknown, networkStatus: NetworkStatus): boolean {
  // Don't retry if offline
  if (!networkStatus.isOnline) {
    return false;
  }

  // Don't retry auth/permission errors
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes('401') || message.includes('403') || message.includes('unauthorized') || message.includes('forbidden')) {
      return false;
    }
  }

  // Retry network errors when online
  return true;
}

/**
 * Create a debounced network status checker
 */
export function createNetworkStatusChecker(
  onStatusChange: (status: NetworkStatus) => void,
  debounceMs: number = 1000
) {
  let timeoutId: NodeJS.Timeout;
  
  const checkStatus = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      
      const status: NetworkStatus = {
        isOnline: navigator.onLine,
        isSlowConnection: connection ? (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') : false,
        connectionType: connection?.effectiveType,
      };
      
      onStatusChange(status);
    }, debounceMs);
  };

  return {
    check: checkStatus,
    cleanup: () => clearTimeout(timeoutId),
  };
}