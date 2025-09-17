/**
 * Custom hook for alarm management operations
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { alarmService } from '../services/instances';
import { useAuth } from '../contexts/AuthContext';
import type { 
  AlarmInfo, 
  AlarmQuery, 
  AlarmSeverity, 
  AlarmStatus,
  EntityId 
} from '../types/thingsboard';
import type { PageData, PageLink } from '../types/api';

export interface UseAlarmsOptions {
  entityId?: EntityId;
  autoRefresh?: boolean;
  refreshInterval?: number;
  initialPageSize?: number;
}

export interface UseAlarmsResult {
  alarms: AlarmInfo[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  pageSize: number;
  searchText: string;
  severityFilter: AlarmSeverity[];
  statusFilter: AlarmStatus[];
  typeFilter: string[];
  availableTypes: string[];
  
  // Actions
  loadAlarms: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  setSearchText: (text: string) => void;
  setSeverityFilter: (severities: AlarmSeverity[]) => void;
  setStatusFilter: (statuses: AlarmStatus[]) => void;
  setTypeFilter: (types: string[]) => void;
  acknowledgeAlarm: (alarmId: string) => Promise<void>;
  clearAlarm: (alarmId: string) => Promise<void>;
  bulkAcknowledgeAlarms: (alarmIds: string[]) => Promise<void>;
  bulkClearAlarms: (alarmIds: string[]) => Promise<void>;
  refresh: () => void;
}

export function useAlarms(options: UseAlarmsOptions = {}): UseAlarmsResult {
  const {
    entityId,
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds
    initialPageSize = 25
  } = options;

  const { state } = useAuth();
  const { user } = state;

  // State
  const [alarms, setAlarms] = useState<AlarmInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [searchText, setSearchText] = useState('');
  const [severityFilter, setSeverityFilter] = useState<AlarmSeverity[]>([]);
  const [statusFilter, setStatusFilter] = useState<AlarmStatus[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [availableTypes, setAvailableTypes] = useState<string[]>([]);

  // Refs for cleanup
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  // Load alarms function
  const loadAlarms = useCallback(async () => {
    if (!mountedRef.current) return;
    
    setLoading(true);
    setError(null);

    try {
      const pageLink: PageLink = {
        page,
        pageSize,
        textSearch: searchText || undefined,
        sortOrder: 'DESC'
      };

      const query: AlarmQuery = {
        pageLink,
        entityId,
        severityList: severityFilter.length > 0 ? severityFilter : undefined,
        statusList: statusFilter.length > 0 ? statusFilter : undefined,
        typeList: typeFilter.length > 0 ? typeFilter : undefined,
      };

      // Use role-aware method if no specific entity is provided
      let result: PageData<AlarmInfo>;
      if (!entityId && user) {
        const pageLink: PageLink = {
          page,
          pageSize,
          textSearch: searchText || undefined,
          sortOrder: 'DESC'
        };
        result = await alarmService.getAlarmsRoleAware(pageLink, user);
      } else {
        result = await alarmService.getAlarms(query);
      }
      
      if (mountedRef.current) {
        setAlarms(result.data);
        setTotalCount(result.totalElements);
      }
    } catch (err) {
      if (mountedRef.current) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load alarms';
        setError(errorMessage);
        console.error('Error loading alarms:', err);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [page, pageSize, searchText, severityFilter, statusFilter, typeFilter, entityId, user]);

  // Load available alarm types
  const loadAlarmTypes = useCallback(async () => {
    try {
      const types = await alarmService.getAlarmTypes();
      if (mountedRef.current) {
        setAvailableTypes(types);
      }
    } catch (err) {
      console.error('Error loading alarm types:', err);
    }
  }, []);

  // Acknowledge alarm
  const acknowledgeAlarm = useCallback(async (alarmId: string) => {
    try {
      await alarmService.acknowledgeAlarm(alarmId);
      // Refresh alarms after acknowledgment
      await loadAlarms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to acknowledge alarm';
      setError(errorMessage);
      throw err;
    }
  }, [loadAlarms]);

  // Clear alarm
  const clearAlarm = useCallback(async (alarmId: string) => {
    try {
      await alarmService.clearAlarm(alarmId);
      // Refresh alarms after clearing
      await loadAlarms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear alarm';
      setError(errorMessage);
      throw err;
    }
  }, [loadAlarms]);

  // Bulk acknowledge alarms
  const bulkAcknowledgeAlarms = useCallback(async (alarmIds: string[]) => {
    try {
      await alarmService.bulkAcknowledgeAlarms(alarmIds);
      // Refresh alarms after bulk acknowledgment
      await loadAlarms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to acknowledge alarms';
      setError(errorMessage);
      throw err;
    }
  }, [loadAlarms]);

  // Bulk clear alarms
  const bulkClearAlarms = useCallback(async (alarmIds: string[]) => {
    try {
      await alarmService.bulkClearAlarms(alarmIds);
      // Refresh alarms after bulk clearing
      await loadAlarms();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear alarms';
      setError(errorMessage);
      throw err;
    }
  }, [loadAlarms]);

  // Manual refresh function
  const refresh = useCallback(() => {
    loadAlarms();
  }, [loadAlarms]);

  // Reset page when filters change
  useEffect(() => {
    setPage(0);
  }, [searchText, severityFilter, statusFilter, typeFilter]);

  // Load alarms when dependencies change
  useEffect(() => {
    loadAlarms();
  }, [loadAlarms]);

  // Load alarm types on mount
  useEffect(() => {
    loadAlarmTypes();
  }, [loadAlarmTypes]);

  // Auto-refresh setup
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        loadAlarms();
      }, refreshInterval);

      return () => {
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
        }
      };
    }
  }, [autoRefresh, refreshInterval, loadAlarms]);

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
    alarms,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    severityFilter,
    statusFilter,
    typeFilter,
    availableTypes,
    
    // Actions
    loadAlarms,
    setPage,
    setPageSize,
    setSearchText,
    setSeverityFilter,
    setStatusFilter,
    setTypeFilter,
    acknowledgeAlarm,
    clearAlarm,
    bulkAcknowledgeAlarms,
    bulkClearAlarms,
    refresh,
  };
}