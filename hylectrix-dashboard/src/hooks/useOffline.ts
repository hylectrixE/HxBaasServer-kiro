/**
 * Hook for detecting offline status and managing offline functionality
 */

import { useState, useEffect, useCallback } from 'react';
import { getServiceWorkerStatus } from '../utils/serviceWorker';

export interface OfflineState {
  isOnline: boolean;
  isOfflineReady: boolean;
  hasServiceWorker: boolean;
}

export function useOffline() {
  const [state, setState] = useState<OfflineState>({
    isOnline: navigator.onLine,
    isOfflineReady: false,
    hasServiceWorker: false,
  });

  // Check service worker status
  const checkServiceWorkerStatus = useCallback(async () => {
    const status = await getServiceWorkerStatus();
    setState(prev => ({
      ...prev,
      hasServiceWorker: status.isSupported && status.isRegistered,
      isOfflineReady: status.isControlling,
    }));
  }, []);

  // Handle online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check service worker status on mount
    checkServiceWorkerStatus();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkServiceWorkerStatus]);

  // Listen for service worker updates
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        setState(prev => ({ ...prev, isOfflineReady: true }));
      });
    }
  }, []);

  return {
    ...state,
    refreshServiceWorkerStatus: checkServiceWorkerStatus,
  };
}