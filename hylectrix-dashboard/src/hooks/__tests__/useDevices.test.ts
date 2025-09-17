/**
 * Unit tests for useDevices hook
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useDevices } from '../useDevices';
import { deviceService } from '../../services/instances';
import type { Device, PageData } from '../../types';

// Mock the device service
vi.mock('../../services/instances', () => ({
  deviceService: {
    getDevices: vi.fn(),
    deleteDevice: vi.fn(),
  },
}));

const mockDeviceService = vi.mocked(deviceService);

const mockDevice: Device = {
  id: { id: 'device-1', entityType: 'DEVICE' },
  name: 'Test Device',
  type: 'Sensor',
  label: 'Test Label',
  createdTime: Date.now(),
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  deviceProfileId: { id: 'profile-1', entityType: 'DEVICE_PROFILE' },
};

const mockPageData: PageData<Device> = {
  data: [mockDevice],
  totalElements: 1,
  totalPages: 1,
  hasNext: false,
};

describe('useDevices', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeviceService.getDevices.mockResolvedValue(mockPageData);
    mockDeviceService.deleteDevice.mockResolvedValue();
  });

  it('initializes with default values', () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    expect(result.current.devices).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.totalCount).toBe(0);
    expect(result.current.page).toBe(0);
    expect(result.current.pageSize).toBe(10);
    expect(result.current.searchText).toBe('');
  });

  it('loads devices automatically when autoLoad is true', async () => {
    renderHook(() => useDevices());
    
    await waitFor(() => {
      expect(mockDeviceService.getDevices).toHaveBeenCalledWith({
        page: 0,
        pageSize: 10,
        sortProperty: 'name',
        sortOrder: 'ASC',
      });
    });
  });

  it('does not load devices automatically when autoLoad is false', () => {
    renderHook(() => useDevices({ autoLoad: false }));
    
    expect(mockDeviceService.getDevices).not.toHaveBeenCalled();
  });

  it('loads devices and updates state', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    await act(async () => {
      await result.current.loadDevices();
    });
    
    expect(result.current.devices).toEqual([mockDevice]);
    expect(result.current.totalCount).toBe(1);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('handles loading error', async () => {
    const errorMessage = 'Failed to load devices';
    mockDeviceService.getDevices.mockRejectedValue(new Error(errorMessage));
    
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    await act(async () => {
      await result.current.loadDevices();
    });
    
    expect(result.current.devices).toEqual([]);
    expect(result.current.error).toBe(errorMessage);
    expect(result.current.loading).toBe(false);
  });

  it('sets loading state during load', async () => {
    let resolvePromise: (value: PageData<Device>) => void;
    const promise = new Promise<PageData<Device>>((resolve) => {
      resolvePromise = resolve;
    });
    mockDeviceService.getDevices.mockReturnValue(promise);
    
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    act(() => {
      result.current.loadDevices();
    });
    
    expect(result.current.loading).toBe(true);
    
    await act(async () => {
      resolvePromise!(mockPageData);
      await promise;
    });
    
    expect(result.current.loading).toBe(false);
  });

  it('updates page and triggers reload', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    await act(async () => {
      result.current.setPage(1);
    });
    
    expect(result.current.page).toBe(1);
    
    await act(async () => {
      await result.current.loadDevices();
    });
    
    expect(mockDeviceService.getDevices).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
  });

  it('updates page size and resets page', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    // Set page to 1 first
    act(() => {
      result.current.setPage(1);
    });
    
    expect(result.current.page).toBe(1);
    
    // Change page size should reset page to 0
    act(() => {
      result.current.setPageSize(25);
    });
    
    expect(result.current.pageSize).toBe(25);
    expect(result.current.page).toBe(0);
  });

  it('updates search text and resets page', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    // Set page to 1 first
    act(() => {
      result.current.setPage(1);
    });
    
    expect(result.current.page).toBe(1);
    
    // Change search text should reset page to 0
    act(() => {
      result.current.setSearchText('test search');
    });
    
    expect(result.current.searchText).toBe('test search');
    expect(result.current.page).toBe(0);
  });

  it('includes search text in API call', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    act(() => {
      result.current.setSearchText('test search');
    });
    
    await act(async () => {
      await result.current.loadDevices();
    });
    
    expect(mockDeviceService.getDevices).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      textSearch: 'test search',
      sortProperty: 'name',
      sortOrder: 'ASC',
    });
  });

  it('deletes device and refreshes list', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    await act(async () => {
      await result.current.deleteDevice('device-1');
    });
    
    expect(mockDeviceService.deleteDevice).toHaveBeenCalledWith('device-1');
    expect(mockDeviceService.getDevices).toHaveBeenCalled();
  });

  it('handles delete error', async () => {
    const errorMessage = 'Failed to delete device';
    mockDeviceService.deleteDevice.mockRejectedValue(new Error(errorMessage));
    
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    // Verify the error is thrown
    await expect(
      act(async () => {
        await result.current.deleteDevice('device-1');
      })
    ).rejects.toThrow(errorMessage);
    
    // Verify the service was called
    expect(mockDeviceService.deleteDevice).toHaveBeenCalledWith('device-1');
  });

  it('refreshes devices', async () => {
    const { result } = renderHook(() => useDevices({ autoLoad: false }));
    
    await act(async () => {
      await result.current.refreshDevices();
    });
    
    expect(mockDeviceService.getDevices).toHaveBeenCalled();
  });

  it('uses custom page size from options', () => {
    const { result } = renderHook(() => useDevices({ pageSize: 25, autoLoad: false }));
    
    expect(result.current.pageSize).toBe(25);
  });
});