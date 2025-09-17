/**
 * Tests for useAssets hook
 */

import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useAssets } from '../useAssets';
import { assetService } from '../../services/instances';
import type { Asset, PageData } from '../../types';

// Mock the asset service
vi.mock('../../services/instances', () => ({
  assetService: {
    getAssets: vi.fn(),
    getAssetsByType: vi.fn(),
    getAssetTypes: vi.fn(),
    deleteAsset: vi.fn(),
  },
}));

const mockAssetService = vi.mocked(assetService);

const mockAsset: Asset = {
  id: { id: 'asset-1', entityType: 'ASSET' },
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  name: 'Test Asset',
  type: 'Building',
  createdTime: Date.now(),
  label: 'Test Label',
  additionalInfo: {},
};

const mockPageData: PageData<Asset> = {
  data: [mockAsset],
  totalPages: 1,
  totalElements: 1,
  hasNext: false,
};

describe('useAssets', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAssetService.getAssets.mockResolvedValue(mockPageData);
    mockAssetService.getAssetsByType.mockResolvedValue(mockPageData);
    mockAssetService.getAssetTypes.mockResolvedValue(['Building', 'Equipment']);
    mockAssetService.deleteAsset.mockResolvedValue();
  });

  it('should load assets on mount', async () => {
    const { result } = renderHook(() => useAssets());

    expect(result.current.loading).toBe(true);

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockAssetService.getAssets).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
    expect(result.current.assets).toEqual([mockAsset]);
    expect(result.current.loading).toBe(false);
    expect(result.current.totalCount).toBe(1);
  });

  it('should load asset types on mount', async () => {
    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockAssetService.getAssetTypes).toHaveBeenCalled();
    expect(result.current.assetTypes).toEqual(['Building', 'Equipment']);
  });

  it('should filter by asset type when set', async () => {
    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    await act(async () => {
      result.current.setAssetType('Building');
    });

    expect(mockAssetService.getAssetsByType).toHaveBeenCalledWith('Building', {
      page: 0,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
  });

  it('should handle search text changes', async () => {
    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    await act(async () => {
      result.current.setSearchText('test');
    });

    expect(mockAssetService.getAssets).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      textSearch: 'test',
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
  });

  it('should handle page changes', async () => {
    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    await act(async () => {
      result.current.setPage(1);
    });

    expect(mockAssetService.getAssets).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
  });

  it('should delete asset and refresh list', async () => {
    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    await act(async () => {
      result.current.deleteAsset('asset-1');
    });

    expect(mockAssetService.deleteAsset).toHaveBeenCalledWith('asset-1');
    expect(mockAssetService.getAssets).toHaveBeenCalledTimes(2); // Initial load + refresh
  });

  it('should handle errors gracefully', async () => {
    const error = new Error('Failed to load assets');
    mockAssetService.getAssets.mockRejectedValue(error);

    const { result } = renderHook(() => useAssets());

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.error).toBe('Failed to load assets');
    expect(result.current.loading).toBe(false);
  });

  it('should not auto-load when autoLoad is false', () => {
    renderHook(() => useAssets({ autoLoad: false }));

    expect(mockAssetService.getAssets).not.toHaveBeenCalled();
  });
});