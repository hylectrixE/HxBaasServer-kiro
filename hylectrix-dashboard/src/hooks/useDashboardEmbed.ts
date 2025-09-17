/**
 * Custom hook for managing dashboard embedding functionality
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dashboardService } from '../services/instances';
import type { Dashboard } from '../types/thingsboard';

interface UseDashboardEmbedOptions {
  dashboardId: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onError?: (error: string) => void;
  onLoad?: () => void;
}

interface UseDashboardEmbedReturn {
  embedUrl: string | null;
  dashboard: Dashboard | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
  clearError: () => void;
}

export function useDashboardEmbed({
  dashboardId,
  autoRefresh = true,
  refreshInterval = 300000, // 5 minutes
  onError,
  onLoad,
}: UseDashboardEmbedOptions): UseDashboardEmbedReturn {
  const { state: authState, refreshToken } = useAuth();
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const refreshIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const mountedRef = useRef(true);

  // Generate embed URL with current JWT token
  const generateEmbedUrl = useCallback(async (): Promise<string> => {
    if (!authState.token) {
      throw new Error('No authentication token available');
    }

    try {
      // Verify dashboard access and get dashboard info
      const dashboardData = await dashboardService.getDashboard(dashboardId);
      
      if (mountedRef.current) {
        setDashboard(dashboardData);
      }
      
      // Generate embed URL with JWT token
      const url = dashboardService.generateEmbedUrl(dashboardId, authState.token);
      return url;
    } catch (err) {
      const error = err as Error;
      
      // Handle specific error types
      if (error.message.includes('403') || error.message.includes('Forbidden')) {
        throw new Error('You do not have permission to view this dashboard');
      } else if (error.message.includes('404') || error.message.includes('Not Found')) {
        throw new Error('Dashboard not found');
      } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        throw new Error('Authentication required to view dashboard');
      } else {
        throw new Error(`Failed to load dashboard: ${error.message}`);
      }
    }
  }, [dashboardId, authState.token]);

  // Load dashboard with error handling
  const loadDashboard = useCallback(async () => {
    if (!authState.isAuthenticated || !authState.token) {
      setError('Authentication required to view dashboard');
      setIsLoading(false);
      return;
    }

    if (!mountedRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      const url = await generateEmbedUrl();
      
      if (mountedRef.current) {
        setEmbedUrl(url);
        setError(null);
        onLoad?.();
      }
    } catch (err) {
      const error = err as Error;
      
      if (mountedRef.current) {
        setError(error.message);
        setEmbedUrl(null);
        onError?.(error.message);
      }
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [authState.isAuthenticated, authState.token, generateEmbedUrl, onError, onLoad]);

  // Handle token refresh for embedded dashboard
  const handleTokenRefresh = useCallback(async () => {
    if (!mountedRef.current) return;

    try {
      await refreshToken();
      // Reload dashboard with new token after a short delay
      setTimeout(() => {
        if (mountedRef.current) {
          loadDashboard();
        }
      }, 100);
    } catch (err) {
      if (mountedRef.current) {
        setError('Session expired. Please login again.');
        setEmbedUrl(null);
      }
    }
  }, [refreshToken, loadDashboard]);

  // Manual refresh function
  const refresh = useCallback(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Clear error function
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Setup auto-refresh interval
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0 && authState.isAuthenticated) {
      refreshIntervalRef.current = setInterval(() => {
        if (mountedRef.current) {
          handleTokenRefresh();
        }
      }, refreshInterval);
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [autoRefresh, refreshInterval, authState.isAuthenticated, handleTokenRefresh]);

  // Initial load when dependencies change
  useEffect(() => {
    if (dashboardId && authState.isAuthenticated) {
      loadDashboard();
    } else if (!authState.isAuthenticated) {
      setError('Authentication required');
      setIsLoading(false);
    }
  }, [dashboardId, authState.isAuthenticated, loadDashboard]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  return {
    embedUrl,
    dashboard,
    isLoading,
    error,
    refresh,
    clearError,
  };
}