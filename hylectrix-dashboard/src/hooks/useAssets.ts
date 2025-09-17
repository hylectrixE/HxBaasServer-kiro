/**
 * Custom hook for asset management operations
 */

import { useState, useEffect, useCallback } from 'react';
import { assetService } from '../services/instances';
import { useAuth } from '../contexts/AuthContext';
import type { Asset, PageLink, PageData } from '../types';

export interface UseAssetsOptions {
  pageSize?: number;
  autoLoad?: boolean;
  assetType?: string;
}

export interface UseAssetsReturn {
  assets: Asset[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  searchText: string;
  assetType: string;
  assetTypes: string[];
  loadAssets: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearchText: (text: string) => void;
  setAssetType: (type: string) => void;
  refreshAssets: () => Promise<void>;
  deleteAsset: (assetId: string) => Promise<void>;
}

export function useAssets(options: UseAssetsOptions = {}): UseAssetsReturn {
  const { pageSize: initialPageSize = 10, autoLoad = true, assetType: initialAssetType = '' } = options;
  const { state } = useAuth();
  const { user } = state;

  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [searchText, setSearchText] = useState('');
  const [assetType, setAssetType] = useState(initialAssetType);
  const [assetTypes, setAssetTypes] = useState<string[]>([]);

  // Load asset types
  const loadAssetTypes = useCallback(async () => {
    try {
      const types = await assetService.getAssetTypes();
      setAssetTypes(types);
    } catch (err) {
      console.error('Error loading asset types:', err);
    }
  }, []);

  const loadAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Debug: Log user information
      console.log('useAssets - Current user:', user);
      console.log('useAssets - User authority:', user?.authority);
      console.log('useAssets - User customerId:', user?.customerId);

      const pageLink: PageLink = {
        page,
        pageSize,
        textSearch: searchText || undefined,
        sortProperty: 'name',
        sortOrder: 'ASC',
      };

      let result: PageData<Asset>;
      
      if (assetType) {
        console.log('useAssets - Calling getAssetsByType with user:', user);
        result = await assetService.getAssetsByType(assetType, pageLink, user);
      } else {
        console.log('useAssets - Calling getAssets with user:', user);
        result = await assetService.getAssets(pageLink, user);
      }
      
      setAssets(result.data);
      setTotalCount(result.totalElements);
    } catch (err) {
      let errorMessage = 'Failed to load assets';
      
      if (err instanceof Error) {
        // Provide more specific error messages for common issues
        if (err.message.includes('403') || err.message.includes('Forbidden')) {
          errorMessage = 'Access denied. You may not have permission to view assets, or you need to be assigned to a customer.';
        } else if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Authentication expired. Please log in again.';
        } else if (err.message.includes('Network Error') || !navigator.onLine) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else {
          errorMessage = `Failed to load assets: ${err.message}`;
        }
      }
      
      setError(errorMessage);
      console.error('Error loading assets:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchText, assetType, user]);

  const refreshAssets = useCallback(async () => {
    await loadAssets();
  }, [loadAssets]);

  const deleteAsset = useCallback(async (assetId: string) => {
    let hasError = false;
    try {
      await assetService.deleteAsset(assetId);
    } catch (err) {
      hasError = true;
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete asset';
      setError(errorMessage);
      throw err;
    }
    
    // Only refresh if there was no error
    if (!hasError) {
      await refreshAssets();
    }
  }, [refreshAssets]);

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

  // Handle asset type changes
  const handleSetAssetType = useCallback((type: string) => {
    setAssetType(type);
    setPage(0); // Reset to first page when changing type
  }, []);

  // Load asset types on mount
  useEffect(() => {
    loadAssetTypes();
  }, [loadAssetTypes]);

  // Load assets when dependencies change
  useEffect(() => {
    if (autoLoad) {
      loadAssets();
    }
  }, [loadAssets, autoLoad]);

  return {
    assets,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    assetType,
    assetTypes,
    loadAssets,
    setPage: handleSetPage,
    setPageSize: handleSetPageSize,
    setSearchText: handleSetSearchText,
    setAssetType: handleSetAssetType,
    refreshAssets,
    deleteAsset,
  };
}