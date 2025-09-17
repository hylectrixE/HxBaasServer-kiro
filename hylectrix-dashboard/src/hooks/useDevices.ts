/**
 * Custom hook for device management operations
 */

import { useState, useEffect, useCallback } from 'react';
import { deviceService } from '../services/instances';
import { useAuth } from '../contexts/AuthContext';
import type { Device, PageLink, PageData } from '../types';

export interface UseDevicesOptions {
  pageSize?: number;
  autoLoad?: boolean;
}

export interface UseDevicesReturn {
  devices: Device[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  searchText: string;
  loadDevices: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearchText: (text: string) => void;
  refreshDevices: () => Promise<void>;
  deleteDevice: (deviceId: string) => Promise<void>;
}

export function useDevices(options: UseDevicesOptions = {}): UseDevicesReturn {
  const { pageSize: initialPageSize = 10, autoLoad = true } = options;
  const { state } = useAuth();
  const { user } = state;

  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [searchText, setSearchText] = useState('');

  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const pageLink: PageLink = {
        page,
        pageSize,
        textSearch: searchText || undefined,
        sortProperty: 'name',
        sortOrder: 'ASC',
      };

      const result: PageData<Device> = await deviceService.getDevicesRoleAware(pageLink, user);
      
      // Debug: Log the actual device data to see what we're getting
      console.log('Device data received:', result.data);
      if (result.data.length > 0) {
        console.log('First device structure:', result.data[0]);
      }
      
      setDevices(result.data);
      setTotalCount(result.totalElements);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load devices';
      setError(errorMessage);
      console.error('Error loading devices:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchText, user]);

  const refreshDevices = useCallback(async () => {
    await loadDevices();
  }, [loadDevices]);

  const deleteDevice = useCallback(async (deviceId: string) => {
    let hasError = false;
    try {
      await deviceService.deleteDevice(deviceId);
    } catch (err) {
      hasError = true;
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete device';
      setError(errorMessage);
      throw err;
    }
    
    // Only refresh if there was no error
    if (!hasError) {
      await refreshDevices();
    }
  }, [refreshDevices]);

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

  // Load devices when dependencies change
  useEffect(() => {
    if (autoLoad) {
      loadDevices();
    }
  }, [loadDevices, autoLoad]);

  return {
    devices,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    loadDevices,
    setPage: handleSetPage,
    setPageSize: handleSetPageSize,
    setSearchText: handleSetSearchText,
    refreshDevices,
    deleteDevice,
  };
}