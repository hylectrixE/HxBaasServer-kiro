/**
 * Custom hook for customer management operations
 */

import { useState, useEffect, useCallback } from 'react';
import { customerService } from '../services/instances';
import type { Customer } from '../services/customerService';
import type { PageLink, PageData } from '../types';

export interface UseCustomersOptions {
  pageSize?: number;
  autoLoad?: boolean;
}

export interface UseCustomersReturn {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  searchText: string;
  loadCustomers: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearchText: (text: string) => void;
  refreshCustomers: () => Promise<void>;
}

export function useCustomers(options: UseCustomersOptions = {}): UseCustomersReturn {
  const { pageSize: initialPageSize = 10, autoLoad = true } = options;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [searchText, setSearchText] = useState('');

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const pageLink: PageLink = {
        page,
        pageSize,
        textSearch: searchText || undefined,
        sortProperty: 'title',
        sortOrder: 'ASC',
      };

      const result: PageData<Customer> = await customerService.getCustomers(pageLink);
      
      setCustomers(result.data);
      setTotalCount(result.totalElements);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load customers';
      setError(errorMessage);
      console.error('Error loading customers:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchText]);

  const refreshCustomers = useCallback(async () => {
    await loadCustomers();
  }, [loadCustomers]);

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

  // Load customers when dependencies change
  useEffect(() => {
    if (autoLoad) {
      loadCustomers();
    }
  }, [loadCustomers, autoLoad]);

  return {
    customers,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    loadCustomers,
    setPage: handleSetPage,
    setPageSize: handleSetPageSize,
    setSearchText: handleSetSearchText,
    refreshCustomers,
  };
}