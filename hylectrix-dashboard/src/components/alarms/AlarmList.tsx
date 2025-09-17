/**
 * Alarm list component with real-time updates, filtering, and actions
 */

import { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Checkbox,
  Button,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  CheckCircle as BulkAckIcon,
  Clear as BulkClearIcon,
} from '@mui/icons-material';
import { DataTable, type Column } from '../shared/DataTable';
import { AlarmSeverityBadge } from './AlarmSeverityBadge';
import { AlarmStatusBadge } from './AlarmStatusBadge';
import { AlarmActions } from './AlarmActions';
import { AlarmFilters } from './AlarmFilters';
import { useAlarms } from '../../hooks/useAlarms';
import type { AlarmInfo, EntityId } from '../../types/thingsboard';

export interface AlarmListProps {
  entityId?: EntityId;
  autoRefresh?: boolean;
  refreshInterval?: number;
  showFilters?: boolean;
  showBulkActions?: boolean;
  height?: number | string;
}

export function AlarmList({
  entityId,
  autoRefresh = true,
  refreshInterval = 30000,
  showFilters = true,
  showBulkActions = true,
  height = 600,
}: AlarmListProps) {
  const {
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
  } = useAlarms({ entityId, autoRefresh, refreshInterval });

  const [selectedAlarms, setSelectedAlarms] = useState<string[]>([]);
  const [notification, setNotification] = useState<{
    message: string;
    severity: 'success' | 'error';
  } | null>(null);

  // Handle alarm selection
  const handleSelectAlarm = (alarmId: string, selected: boolean) => {
    setSelectedAlarms(prev => 
      selected 
        ? [...prev, alarmId]
        : prev.filter(id => id !== alarmId)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedAlarms(selected ? alarms.map(alarm => alarm.id.id) : []);
  };

  // Handle individual alarm actions
  const handleAcknowledgeAlarm = async (alarmId: string) => {
    try {
      await acknowledgeAlarm(alarmId);
      setNotification({ message: 'Alarm acknowledged successfully', severity: 'success' });
    } catch (error) {
      setNotification({ message: 'Failed to acknowledge alarm', severity: 'error' });
    }
  };

  const handleClearAlarm = async (alarmId: string) => {
    try {
      await clearAlarm(alarmId);
      setNotification({ message: 'Alarm cleared successfully', severity: 'success' });
    } catch (error) {
      setNotification({ message: 'Failed to clear alarm', severity: 'error' });
    }
  };

  // Handle bulk actions
  const handleBulkAcknowledge = async () => {
    if (selectedAlarms.length === 0) return;
    
    try {
      await bulkAcknowledgeAlarms(selectedAlarms);
      setSelectedAlarms([]);
      setNotification({ 
        message: `${selectedAlarms.length} alarm(s) acknowledged successfully`, 
        severity: 'success' 
      });
    } catch (error) {
      setNotification({ message: 'Failed to acknowledge alarms', severity: 'error' });
    }
  };

  const handleBulkClear = async () => {
    if (selectedAlarms.length === 0) return;
    
    try {
      await bulkClearAlarms(selectedAlarms);
      setSelectedAlarms([]);
      setNotification({ 
        message: `${selectedAlarms.length} alarm(s) cleared successfully`, 
        severity: 'success' 
      });
    } catch (error) {
      setNotification({ message: 'Failed to clear alarms', severity: 'error' });
    }
  };

  // Handle filter clearing
  const handleClearFilters = () => {
    setSeverityFilter([]);
    setStatusFilter([]);
    setTypeFilter([]);
    setSearchText('');
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  // Table columns configuration
  const columns: Column<AlarmInfo>[] = [
    ...(showBulkActions ? [{
      id: 'select' as keyof AlarmInfo,
      label: '',
      minWidth: 50,
      format: (_: any, row: AlarmInfo) => (
        <Checkbox
          size="small"
          checked={selectedAlarms.includes(row.id.id)}
          onChange={(e) => handleSelectAlarm(row.id.id, e.target.checked)}
        />
      ),
    }] : []),
    {
      id: 'severity',
      label: 'Severity',
      minWidth: 120,
      format: (value: any) => <AlarmSeverityBadge severity={value} />,
    },
    {
      id: 'status',
      label: 'Status',
      minWidth: 140,
      format: (value: any) => <AlarmStatusBadge status={value} />,
    },
    {
      id: 'type',
      label: 'Type',
      minWidth: 120,
    },
    {
      id: 'originatorName',
      label: 'Originator',
      minWidth: 150,
    },
    {
      id: 'startTs',
      label: 'Start Time',
      minWidth: 180,
      format: (value: number) => formatTimestamp(value),
    },
    {
      id: 'endTs',
      label: 'End Time',
      minWidth: 180,
      format: (value: number | undefined) => value ? formatTimestamp(value) : '-',
    },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 80,
      align: 'center' as const,
      format: (_: any, row: AlarmInfo) => (
        <AlarmActions
          alarm={row}
          onAcknowledge={handleAcknowledgeAlarm}
          onClear={handleClearAlarm}
        />
      ),
    },
  ];

  return (
    <Box sx={{ height }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Alarms ({totalCount})
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {showBulkActions && selectedAlarms.length > 0 && (
            <>
              <Button
                size="small"
                startIcon={<BulkAckIcon />}
                onClick={handleBulkAcknowledge}
                variant="outlined"
              >
                Acknowledge ({selectedAlarms.length})
              </Button>
              <Button
                size="small"
                startIcon={<BulkClearIcon />}
                onClick={handleBulkClear}
                variant="outlined"
              >
                Clear ({selectedAlarms.length})
              </Button>
            </>
          )}
          <Tooltip title="Refresh">
            <IconButton onClick={refresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filters */}
      {showFilters && (
        <AlarmFilters
          severityFilter={severityFilter}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
          availableTypes={availableTypes}
          onSeverityFilterChange={setSeverityFilter}
          onStatusFilterChange={setStatusFilter}
          onTypeFilterChange={setTypeFilter}
          onClearFilters={handleClearFilters}
        />
      )}

      {/* Bulk selection header */}
      {showBulkActions && alarms.length > 0 && (
        <Box sx={{ mb: 1 }}>
          <Checkbox
            size="small"
            indeterminate={selectedAlarms.length > 0 && selectedAlarms.length < alarms.length}
            checked={alarms.length > 0 && selectedAlarms.length === alarms.length}
            onChange={(e) => handleSelectAll(e.target.checked)}
          />
          <Typography variant="body2" component="span" sx={{ ml: 1 }}>
            {selectedAlarms.length > 0 
              ? `${selectedAlarms.length} of ${alarms.length} selected`
              : 'Select all'
            }
          </Typography>
        </Box>
      )}

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={alarms}
        loading={loading}
        error={error || undefined}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search alarms..."
        emptyMessage="No alarms found"
        rowKey="id"
      />

      {/* Notification Snackbar */}
      {notification && (
        <Snackbar
          open={notification !== null}
          autoHideDuration={6000}
          onClose={() => setNotification(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={() => setNotification(null)} 
            severity={notification.severity}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}