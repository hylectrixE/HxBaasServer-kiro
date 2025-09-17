/**
 * Tests for useTelemetry hook
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useTelemetry } from '../useTelemetry';
import type { EntityId, TelemetryData } from '../../types';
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

// Mock the services
vi.mock('../../services/instances', () => ({
  telemetryService: {
    getTelemetry: vi.fn(),
  },
  websocketService: {
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
    getConnectionStatus: vi.fn(),
    addStatusListener: vi.fn(),
    removeStatusListener: vi.fn(),
    connect: vi.fn(),
  },
}));

// Import after mocking
const { telemetryService, websocketService } = await import('../../services/instances');
const mockTelemetryService = telemetryService as any;
const mockWebSocketService = websocketService as any;

const mockEntityId: EntityId = {
  id: 'device-123',
  entityType: 'DEVICE',
};

const mockTelemetryData: TelemetryData = {
  temperature: [
    { ts: 1000, value: 25.5 },
    { ts: 2000, value: 26.0 },
  ],
  humidity: [
    { ts: 1000, value: 60 },
    { ts: 2000, value: 62 },
  ],
};

describe('useTelemetry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWebSocketService.getConnectionStatus.mockReturnValue('DISCONNECTED');
  });

  it('fetches telemetry data on mount', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature', 'humidity'],
      })
    );

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockTelemetryService.getTelemetry).toHaveBeenCalledWith(
      'DEVICE',
      'device-123',
      expect.objectContaining({
        keys: 'temperature,humidity',
      })
    );

    expect(result.current.data).toEqual(mockTelemetryData);
    expect(result.current.error).toBeNull();
  });

  it('handles fetch error', async () => {
    const errorMessage = 'Failed to fetch telemetry';
    mockTelemetryService.getTelemetry.mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(errorMessage);
    expect(result.current.data).toEqual({});
  });

  it('subscribes to real-time updates when enabled', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);
    mockWebSocketService.subscribe.mockReturnValue(123);

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
        realTime: true,
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.subscribe();
    });

    expect(mockWebSocketService.subscribe).toHaveBeenCalledWith(
      expect.objectContaining({
        entityId: mockEntityId,
        keys: ['temperature'],
      }),
      expect.objectContaining({
        onUpdate: expect.any(Function),
        onError: expect.any(Function),
      })
    );

    expect(result.current.isSubscribed).toBe(true);
  });

  it('unsubscribes from real-time updates', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);
    mockWebSocketService.subscribe.mockReturnValue(123);

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
        realTime: true,
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.subscribe();
    });

    expect(result.current.isSubscribed).toBe(true);

    act(() => {
      result.current.unsubscribe();
    });

    expect(mockWebSocketService.unsubscribe).toHaveBeenCalledWith(123);
    expect(result.current.isSubscribed).toBe(false);
  });

  it('refreshes data manually', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Clear the initial call
    mockTelemetryService.getTelemetry.mockClear();

    await act(async () => {
      await result.current.refresh();
    });

    expect(mockTelemetryService.getTelemetry).toHaveBeenCalledTimes(1);
  });

  it('handles connection status changes', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);
    
    let statusListener: (status: any) => void = () => {};
    mockWebSocketService.addStatusListener.mockImplementation((listener) => {
      statusListener = listener;
    });

    const { result } = renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
        realTime: true,
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.connectionStatus).toBe('DISCONNECTED');

    // Simulate connection status change
    act(() => {
      statusListener('CONNECTED');
    });

    expect(result.current.connectionStatus).toBe('CONNECTED');
  });

  it('includes query parameters in telemetry request', async () => {
    mockTelemetryService.getTelemetry.mockResolvedValue(mockTelemetryData);

    renderHook(() =>
      useTelemetry({
        entityId: mockEntityId,
        keys: ['temperature'],
        startTs: 1000,
        endTs: 2000,
        interval: 60000,
        limit: 100,
        agg: 'AVG',
      })
    );

    await waitFor(() => {
      expect(mockTelemetryService.getTelemetry).toHaveBeenCalledWith(
        'DEVICE',
        'device-123',
        expect.objectContaining({
          keys: 'temperature',
          startTs: 1000,
          endTs: 2000,
          interval: 60000,
          limit: 100,
          agg: 'AVG',
        })
      );
    });
  });

  it('does not fetch when entityId or keys are empty', () => {
    renderHook(() =>
      useTelemetry({
        entityId: { id: '', entityType: 'DEVICE' },
        keys: [],
      })
    );

    expect(mockTelemetryService.getTelemetry).not.toHaveBeenCalled();
  });
});