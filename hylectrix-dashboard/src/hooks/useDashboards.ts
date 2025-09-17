/**
 * Custom hook for dashboard management operations
 */

import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/instances';
import { useAuth } from '../contexts/AuthContext';
import type { DashboardInfo, PageLink, PageData } from '../types';

export interface UseDashboardsOptions {
  pageSize?: number;
  autoLoad?: boolean;
}

export interface UseDashboardsReturn {
  dashboards: DashboardInfo[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  searchText: string;
  loadDashboards: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearchText: (text: string) => void;
  refreshDashboards: () => Promise<void>;
  deleteDashboard: (dashboardId: string) => Promise<void>;
}

export function useDashboards(options: UseDashboardsOptions = {}): UseDashboardsReturn {
  const { pageSize: initialPageSize = 12, autoLoad = true } = options;
  const { state } = useAuth();
  const { user } = state;

  const [dashboards, setDashboards] = useState<DashboardInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [searchText, setSearchText] = useState('');

  const loadDashboards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Debug: Log user information
      console.log('useDashboards - Current user:', user);
      console.log('useDashboards - User authority:', user?.authority);
      console.log('useDashboards - User customerId:', user?.customerId);

      const pageLink: PageLink = {
        page,
        pageSize,
        textSearch: searchText || undefined,
        sortProperty: 'title',
        sortOrder: 'ASC',
      };

      const result: PageData<DashboardInfo> = await dashboardService.getDashboards(pageLink, user || undefined);
      
      setDashboards(result.data);
      setTotalCount(result.totalElements);
    } catch (err) {
      let errorMessage = 'Failed to load dashboards';
      
      if (err instanceof Error) {
        // Provide more specific error messages for common issues
        if (err.message.includes('403') || err.message.includes('Forbidden')) {
          errorMessage = 'Access denied. You may not have permission to view dashboards, or you need to be assigned to a customer.';
        } else if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Authentication expired. Please log in again.';
        } else if (err.message.includes('Network Error') || !navigator.onLine) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else {
          errorMessage = `Failed to load dashboards: ${err.message}`;
        }
      }
      
      setError(errorMessage);
      console.error('Error loading dashboards:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchText, user]);

  const refreshDashboards = useCallback(async () => {
    await loadDashboards();
  }, [loadDashboards]);

  const deleteDashboard = useCallback(async (dashboardId: string) => {
    let hasError = false;
    try {
      await dashboardService.deleteDashboard(dashboardId);
    } catch (err) {
      hasError = true;
      let errorMessage = 'Failed to delete dashboard';
      
      if (err instanceof Error) {
        if (err.message.includes('403') || err.message.includes('Forbidden')) {
          errorMessage = 'Access denied. You do not have permission to delete dashboards.';
        } else {
          errorMessage = `Failed to delete dashboard: ${err.message}`;
        }
      }
      
      setError(errorMessage);
      throw err;
    }
    
    // Only refresh if there was no error
    if (!hasError) {
      await refreshDashboards();
    }
  }, [refreshDashboards]);

  // Handle page changes
  const handleSetPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  // Handle page size changes
  const handleSetPageSize = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(0); // Reset to first page when changing page size
  }, []);

  // Handle search text changes
  const handleSetSearchText = useCallback((text: string) => {
    setSearchText(text);
    setPage(0); // Reset to first page when searching
  }, []);

  // Load dashboards when dependencies change
  useEffect(() => {
    if (autoLoad) {
      loadDashboards();
    }
  }, [loadDashboards, autoLoad]);

  return {
    dashboards,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    loadDashboards,
    setPage: handleSetPage,
    setPageSize: handleSetPageSize,
    setSearchText: handleSetSearchText,
    refreshDashboards,
    deleteDashboard,
  };
}