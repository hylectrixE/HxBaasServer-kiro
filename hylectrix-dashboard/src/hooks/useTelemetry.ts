/**
 * Hook for managing telemetry data and real-time updates
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { telemetryService, websocketService } from '../services/instances';
import type { EntityId } from '../types/thingsboard';
import type {
  TelemetryData,
  TelemetrySubscription,
  ConnectionStatus,
  RealTimeUpdate,
  TelemetryError,
  ChartSeries,
  ChartDataPoint,
} from '../types/telemetry';

export interface UseTelemetryOptions {
  entityId: EntityId;
  keys: string[];
  realTime?: boolean;
  interval?: number;
  limit?: number;
  startTs?: number;
  endTs?: number;
  agg?: 'NONE' | 'MIN' | 'MAX' | 'AVG' | 'SUM' | 'COUNT';
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export interface UseTelemetryResult {
  data: TelemetryData;
  loading: boolean;
  error: string | null;
  connectionStatus: ConnectionStatus;
  lastUpdate: Date | null;
  refresh: () => Promise<void>;
  subscribe: () => void;
  unsubscribe: () => void;
  isSubscribed: boolean;
}

export const useTelemetry = (options: UseTelemetryOptions): UseTelemetryResult => {
  const [data, setData] = useState<TelemetryData>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('DISCONNECTED');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const subscriptionIdRef = useRef<number | null>(null);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch historical telemetry data
  const fetchTelemetryData = useCallback(async () => {
    if (!options.entityId.id || !options.keys.length) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const query = {
        keys: options.keys.join(','),
        ...(options.startTs && { startTs: options.startTs }),
        ...(options.endTs && { endTs: options.endTs }),
        ...(options.interval && { interval: options.interval }),
        ...(options.limit && { limit: options.limit }),
        ...(options.agg && { agg: options.agg }),
      };

      const telemetryData = await telemetryService.getTelemetry(
        options.entityId.entityType,
        options.entityId.id,
        query
      );

      setData(telemetryData);
      setLastUpdate(new Date());
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch telemetry data';
      setError(errorMessage);
      console.error('Failed to fetch telemetry data:', err);
    } finally {
      setLoading(false);
    }
  }, [options]);

  // Subscribe to real-time updates
  const subscribe = useCallback(() => {
    if (!options.realTime || !options.entityId.id || !options.keys.length || isSubscribed) {
      return;
    }

    const subscription: TelemetrySubscription = {
      entityId: options.entityId,
      keys: options.keys,
      ...(options.interval && { interval: options.interval }),
      ...(options.limit && { limit: options.limit }),
      ...(options.agg && { agg: options.agg }),
    };

    const subscriptionId = websocketService.subscribe(subscription, {
      onUpdate: (update: RealTimeUpdate) => {
        setData(prevData => ({
          ...prevData,
          ...update.data,
        }));
        setLastUpdate(new Date(update.timestamp));
        setError(null);
      },
      onError: (telemetryError: TelemetryError) => {
        setError(telemetryError.message);
        console.error('Telemetry subscription error:', telemetryError);
      },
    });

    subscriptionIdRef.current = subscriptionId;
    setIsSubscribed(true);
  }, [options, isSubscribed]);

  // Unsubscribe from real-time updates
  const unsubscribe = useCallback(() => {
    if (subscriptionIdRef.current !== null) {
      websocketService.unsubscribe(subscriptionIdRef.current);
      subscriptionIdRef.current = null;
      setIsSubscribed(false);
    }
  }, []);

  // Refresh data manually
  const refresh = useCallback(async () => {
    await fetchTelemetryData();
  }, [fetchTelemetryData]);

  // Set up auto-refresh
  useEffect(() => {
    if (options.autoRefresh && options.refreshInterval && !options.realTime) {
      refreshTimerRef.current = setInterval(() => {
        fetchTelemetryData();
      }, options.refreshInterval);

      return () => {
        if (refreshTimerRef.current) {
          clearInterval(refreshTimerRef.current);
        }
      };
    }
  }, [options.autoRefresh, options.refreshInterval, options.realTime, fetchTelemetryData]);

  // Listen to connection status changes
  useEffect(() => {
    const handleStatusChange = (status: ConnectionStatus) => {
      setConnectionStatus(status);
      
      // Auto-subscribe when connected
      if (status === 'CONNECTED' && options.realTime && !isSubscribed) {
        subscribe();
      }
      
      // Clear subscription when disconnected
      if (status === 'DISCONNECTED' || status === 'ERROR') {
        setIsSubscribed(false);
        subscriptionIdRef.current = null;
      }
    };

    websocketService.addStatusListener(handleStatusChange);
    setConnectionStatus(websocketService.getConnectionStatus());

    return () => {
      websocketService.removeStatusListener(handleStatusChange);
    };
  }, [options.realTime, isSubscribed, subscribe]);

  // Initial data fetch
  useEffect(() => {
    fetchTelemetryData();
  }, [fetchTelemetryData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unsubscribe();
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, [unsubscribe]);

  return {
    data,
    loading,
    error,
    connectionStatus,
    lastUpdate,
    refresh,
    subscribe,
    unsubscribe,
    isSubscribed,
  };
};

// Hook for converting telemetry data to chart format
export const useTelemetryChart = (
  telemetryData: TelemetryData,
  keyLabels?: Record<string, string>,
  keyUnits?: Record<string, string>
): ChartSeries[] => {
  return React.useMemo(() => {
    const series: ChartSeries[] = [];

    Object.entries(telemetryData).forEach(([key, dataPoints]) => {
      if (dataPoints && dataPoints.length > 0) {
        const chartData: ChartDataPoint[] = dataPoints
          .map(point => ({
            timestamp: point.ts,
            value: typeof point.value === 'number' ? point.value : parseFloat(String(point.value)) || 0,
            formattedTime: new Date(point.ts).toLocaleTimeString(),
          }))
          .sort((a, b) => a.timestamp - b.timestamp);

        series.push({
          key,
          name: keyLabels?.[key] || key,
          data: chartData,
          unit: keyUnits?.[key],
        });
      }
    });

    return series;
  }, [telemetryData, keyLabels, keyUnits]);
};

export default useTelemetry;