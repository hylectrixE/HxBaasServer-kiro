/**
 * Unit tests for useAlarms hook
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useAlarms } from '../useAlarms';
import { AlarmInfo, AlarmSeverity, AlarmStatus } from '../../types/thingsboard';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

// Mock the alarm service
vi.mock('../../services/instances', () => ({
  alarmService: {
    getAlarms: vi.fn(),
    getAlarmTypes: vi.fn(),
    acknowledgeAlarm: vi.fn(),
    clearAlarm: vi.fn(),
    bulkAcknowledgeAlarms: vi.fn(),
    bulkClearAlarms: vi.fn(),
  },
}));

// Import after mocking
const { alarmService } = await import('../../services/instances');
const mockAlarmService = alarmService as any;

// Mock alarm data
const mockAlarms: AlarmInfo[] = [
  {
    id: { id: 'alarm-1', entityType: 'ALARM' },
    tenantId: { id: 'tenant-1', entityType: 'TENANT' },
    type: 'Temperature High',
    originator: { id: 'device-1', entityType: 'DEVICE' },
    originatorName: 'Temperature Sensor 1',
    severity: AlarmSeverity.CRITICAL,
    status: AlarmStatus.ACTIVE_UNACK,
    acknowledged: false,
    cleared: false,
    startTs: Date.now(),
  },
  {
    id: { id: 'alarm-2', entityType: 'ALARM' },
    tenantId: { id: 'tenant-1', entityType: 'TENANT' },
    type: 'Humidity Low',
    originator: { id: 'device-2', entityType: 'DEVICE' },
    originatorName: 'Humidity Sensor 1',
    severity: AlarmSeverity.MAJOR,
    status: AlarmStatus.ACTIVE_ACK,
    acknowledged: true,
    cleared: false,
    startTs: Date.now(),
  },
];

const mockPageData = {
  data: mockAlarms,
  totalElements: 2,
  totalPages: 1,
  hasNext: false,
};

const mockAlarmTypes = ['Temperature High', 'Humidity Low', 'Connection Lost'];

describe('useAlarms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAlarmService.getAlarms.mockResolvedValue(mockPageData);
    mockAlarmService.getAlarmTypes.mockResolvedValue(mockAlarmTypes);
    mockAlarmService.acknowledgeAlarm.mockResolvedValue();
    mockAlarmService.clearAlarm.mockResolvedValue();
    mockAlarmService.bulkAcknowledgeAlarms.mockResolvedValue();
    mockAlarmService.bulkClearAlarms.mockResolvedValue();
  });

  it('initializes with default values', () => {
    const { result } = renderHook(() => useAlarms());

    expect(result.current.alarms).toEqual([]);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.totalCount).toBe(0);
    expect(result.current.page).toBe(0);
    expect(result.current.pageSize).toBe(25);
    expect(result.current.searchText).toBe('');
    expect(result.current.severityFilter).toEqual([]);
    expect(result.current.statusFilter).toEqual([]);
    expect(result.current.typeFilter).toEqual([]);
  });

  it('loads alarms on mount', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockAlarmService.getAlarms).toHaveBeenCalled();
    expect(result.current.alarms).toEqual(mockAlarms);
    expect(result.current.totalCount).toBe(2);
  });

  it('loads alarm types on mount', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.availableTypes).toEqual(mockAlarmTypes);
    });

    expect(mockAlarmService.getAlarmTypes).toHaveBeenCalled();
  });

  it('updates page correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setPage(1);
    });

    expect(result.current.page).toBe(1);
  });

  it('updates page size correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setPageSize(50);
    });

    expect(result.current.pageSize).toBe(50);
  });

  it('updates search text correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setSearchText('temperature');
    });

    expect(result.current.searchText).toBe('temperature');
  });

  it('updates severity filter correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setSeverityFilter([AlarmSeverity.CRITICAL]);
    });

    expect(result.current.severityFilter).toEqual([AlarmSeverity.CRITICAL]);
  });

  it('updates status filter correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setStatusFilter([AlarmStatus.ACTIVE_UNACK]);
    });

    expect(result.current.statusFilter).toEqual([AlarmStatus.ACTIVE_UNACK]);
  });

  it('updates type filter correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    act(() => {
      result.current.setTypeFilter(['Temperature High']);
    });

    expect(result.current.typeFilter).toEqual(['Temperature High']);
  });

  it('acknowledges alarm correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.acknowledgeAlarm('alarm-1');
    });

    expect(mockAlarmService.acknowledgeAlarm).toHaveBeenCalledWith('alarm-1');
    expect(mockAlarmService.getAlarms).toHaveBeenCalledTimes(2); // Initial load + refresh after acknowledge
  });

  it('clears alarm correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.clearAlarm('alarm-1');
    });

    expect(mockAlarmService.clearAlarm).toHaveBeenCalledWith('alarm-1');
    expect(mockAlarmService.getAlarms).toHaveBeenCalledTimes(2); // Initial load + refresh after clear
  });

  it('bulk acknowledges alarms correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.bulkAcknowledgeAlarms(['alarm-1', 'alarm-2']);
    });

    expect(mockAlarmService.bulkAcknowledgeAlarms).toHaveBeenCalledWith(['alarm-1', 'alarm-2']);
    expect(mockAlarmService.getAlarms).toHaveBeenCalledTimes(2); // Initial load + refresh after bulk acknowledge
  });

  it('bulk clears alarms correctly', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.bulkClearAlarms(['alarm-1', 'alarm-2']);
    });

    expect(mockAlarmService.bulkClearAlarms).toHaveBeenCalledWith(['alarm-1', 'alarm-2']);
    expect(mockAlarmService.getAlarms).toHaveBeenCalledTimes(2); // Initial load + refresh after bulk clear
  });

  it('handles loading state correctly', async () => {
    // Make the service call take some time
    mockAlarmService.getAlarms.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockPageData), 100))
    );

    const { result } = renderHook(() => useAlarms());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it('handles error state correctly', async () => {
    const errorMessage = 'Failed to load alarms';
    mockAlarmService.getAlarms.mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.error).toBe(errorMessage);
    });
  });

  it('resets page when filters change', async () => {
    const { result } = renderHook(() => useAlarms());

    // Set page to 1
    act(() => {
      result.current.setPage(1);
    });

    expect(result.current.page).toBe(1);

    // Change filter - should reset page to 0
    act(() => {
      result.current.setSeverityFilter([AlarmSeverity.CRITICAL]);
    });

    expect(result.current.page).toBe(0);
  });

  it('refreshes alarms manually', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Clear the mock call count
    mockAlarmService.getAlarms.mockClear();

    act(() => {
      result.current.refresh();
    });

    expect(mockAlarmService.getAlarms).toHaveBeenCalledTimes(1);
  });

  it('passes entity ID to alarm query when provided', async () => {
    const entityId = { id: 'device-1', entityType: 'DEVICE' };
    renderHook(() => useAlarms({ entityId }));

    await waitFor(() => {
      expect(mockAlarmService.getAlarms).toHaveBeenCalledWith(
        expect.objectContaining({
          entityId,
        })
      );
    });
  });

  it('includes filters in alarm query when set', async () => {
    const { result } = renderHook(() => useAlarms());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Set filters
    act(() => {
      result.current.setSeverityFilter([AlarmSeverity.CRITICAL]);
      result.current.setStatusFilter([AlarmStatus.ACTIVE_UNACK]);
      result.current.setTypeFilter(['Temperature High']);
    });

    await waitFor(() => {
      expect(mockAlarmService.getAlarms).toHaveBeenCalledWith(
        expect.objectContaining({
          severityList: [AlarmSeverity.CRITICAL],
          statusList: [AlarmStatus.ACTIVE_UNACK],
          typeList: ['Temperature High'],
        })
      );
    });
  });
});