/**
 * Main telemetry dashboard component
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Switch,
  FormControlLabel,
  Typography,
  Alert,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Timeline as TimelineIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useTelemetry, useTelemetryChart } from '../../hooks/useTelemetry';
import { useDevices } from '../../hooks/useDevices';
import { websocketService } from '../../services/instances';
import TelemetryChart from './TelemetryChart';
import TelemetryDisplay from './TelemetryDisplay';
import ConnectionStatusIndicator from './ConnectionStatus';
import type { Device, EntityId } from '../../types/thingsboard';
import type { ChartConfig } from '../../types/telemetry';

interface TelemetryDashboardProps {
  selectedDeviceId?: string;
  onDeviceChange?: (deviceId: string) => void;
}

const TIME_RANGES = [
  { label: 'Last 15 minutes', value: 15 * 60 * 1000 },
  { label: 'Last hour', value: 60 * 60 * 1000 },
  { label: 'Last 6 hours', value: 6 * 60 * 60 * 1000 },
  { label: 'Last 24 hours', value: 24 * 60 * 60 * 1000 },
  { label: 'Last 7 days', value: 7 * 24 * 60 * 60 * 1000 },
];

export const TelemetryDashboard: React.FC<TelemetryDashboardProps> = ({
  selectedDeviceId,
  onDeviceChange,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [availableKeys, setAvailableKeys] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState(TIME_RANGES[1].value); // Default to 1 hour
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  // Fetch devices
  const {
    devices,
    loading: devicesLoading,
    error: devicesError,
  } = useDevices({
    pageSize: 100,
  });

  // Create entity ID for selected device
  const entityId: EntityId | null = selectedDevice
    ? {
        id: selectedDevice.id.id,
        entityType: 'DEVICE',
      }
    : null;

  // Calculate time range
  const now = Date.now();
  const startTs = now - timeRange;
  const endTs = now;

  // Fetch telemetry data
  const {
    data: telemetryData,
    loading: telemetryLoading,
    error: telemetryError,
    connectionStatus,
    lastUpdate,
    refresh,
    unsubscribe,
  } = useTelemetry({
    entityId: entityId!,
    keys: selectedKeys,
    realTime: realTimeEnabled,
    startTs,
    endTs,
    limit: 1000,
    autoRefresh: !realTimeEnabled,
    refreshInterval: 30000, // 30 seconds
  });

  // Convert telemetry data to chart format
  const chartSeries = useTelemetryChart(telemetryData);

  // Handle device selection
  const handleDeviceChange = (deviceId: string) => {
    const device = devices.find(d => d.id.id === deviceId);
    if (device) {
      setSelectedDevice(device);
      setSelectedKeys([]);
      onDeviceChange?.(deviceId);
    }
  };

  // Handle real-time toggle
  const handleRealTimeToggle = async (enabled: boolean) => {
    setRealTimeEnabled(enabled);
    
    if (enabled) {
      // Connect WebSocket if not connected
      if (!wsConnected) {
        try {
          await websocketService.connect();
          setWsConnected(true);
        } catch (error) {
          console.error('Failed to connect WebSocket:', error);
        }
      }
    } else {
      // Unsubscribe from real-time updates
      unsubscribe();
    }
  };

  // Fetch telemetry keys for selected device
  useEffect(() => {
    const fetchTelemetryKeys = async () => {
      if (!selectedDevice) {
        setAvailableKeys([]);
        return;
      }

      try {
        // This would typically come from the telemetry service
        // For now, we'll use some common telemetry keys
        const commonKeys = [
          'temperature',
          'humidity',
          'pressure',
          'voltage',
          'current',
          'power',
          'energy',
          'signal',
          'battery',
          'status',
        ];
        setAvailableKeys(commonKeys);
        
        // Auto-select first few keys
        if (commonKeys.length > 0) {
          setSelectedKeys(commonKeys.slice(0, 3));
        }
      } catch (error) {
        console.error('Failed to fetch telemetry keys:', error);
      }
    };

    fetchTelemetryKeys();
  }, [selectedDevice]);

  // Set initial device selection
  useEffect(() => {
    if (selectedDeviceId && devices.length > 0 && !selectedDevice) {
      const device = devices.find(d => d.id.id === selectedDeviceId);
      if (device) {
        setSelectedDevice(device);
      }
    } else if (!selectedDeviceId && devices.length > 0 && !selectedDevice) {
      // Auto-select first device
      setSelectedDevice(devices[0]);
    }
  }, [selectedDeviceId, devices, selectedDevice]);

  // Create chart config
  const chartConfig: ChartConfig = {
    title: `${selectedDevice?.name || 'Device'} Telemetry`,
    series: chartSeries,
    timeRange: {
      start: startTs,
      end: endTs,
    },
    showLegend: true,
    showGrid: true,
    yAxisLabel: 'Value',
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <TimelineIcon color="primary" />
          <Typography variant="h4" component="h1">
            Real-time Telemetry
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={2}>
          <ConnectionStatusIndicator
            status={connectionStatus}
            lastUpdate={lastUpdate || undefined}
            onRetry={() => websocketService.connect()}
          />
          
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refresh}
            disabled={telemetryLoading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title="Configuration"
          avatar={<SettingsIcon />}
        />
        <CardContent>
          <Box display="flex" flexWrap="wrap" gap={3} alignItems="center">
            <Box minWidth={200} flex={1}>
              <FormControl fullWidth>
                <InputLabel>Device</InputLabel>
                <Select
                  value={selectedDevice?.id.id || ''}
                  onChange={(e) => handleDeviceChange(e.target.value)}
                  disabled={devicesLoading}
                >
                  {devices.map((device) => (
                    <MenuItem key={device.id.id} value={device.id.id}>
                      {device.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box minWidth={200} flex={1}>
              <FormControl fullWidth>
                <InputLabel>Time Range</InputLabel>
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(Number(e.target.value))}
                  disabled={realTimeEnabled}
                >
                  {TIME_RANGES.map((range) => (
                    <MenuItem key={range.value} value={range.value}>
                      {range.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box minWidth={200} flex={1}>
              <FormControl fullWidth>
                <InputLabel>Telemetry Keys</InputLabel>
                <Select
                  multiple
                  value={selectedKeys}
                  onChange={(e) => setSelectedKeys(e.target.value as string[])}
                  disabled={!selectedDevice}
                >
                  {availableKeys.map((key) => (
                    <MenuItem key={key} value={key}>
                      {key}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={realTimeEnabled}
                    onChange={(e) => handleRealTimeToggle(e.target.checked)}
                    disabled={!selectedDevice || selectedKeys.length === 0}
                  />
                }
                label="Real-time Updates"
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Error Messages */}
      {(devicesError || telemetryError) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {devicesError || telemetryError}
        </Alert>
      )}

      {/* Content */}
      {!selectedDevice ? (
        <Card>
          <CardContent>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              minHeight={200}
            >
              <Typography variant="body1" color="text.secondary">
                {devicesLoading ? 'Loading devices...' : 'Please select a device to view telemetry data'}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : selectedKeys.length === 0 ? (
        <Card>
          <CardContent>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              minHeight={200}
            >
              <Typography variant="body1" color="text.secondary">
                Please select telemetry keys to display data
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Box display="flex" flexDirection="column" gap={3}>
          {/* Current Values */}
          <TelemetryDisplay
            title="Current Values"
            data={telemetryData}
            loading={telemetryLoading}
            error={telemetryError || undefined}
            showTimestamp={true}
            showTrend={true}
            keyLabels={selectedKeys.reduce((acc, key) => {
              acc[key] = key.charAt(0).toUpperCase() + key.slice(1);
              return acc;
            }, {} as Record<string, string>)}
          />

          {/* Chart */}
          <TelemetryChart
            config={chartConfig}
            loading={telemetryLoading}
            error={telemetryError || undefined}
            height={400}
          />
        </Box>
      )}
    </Box>
  );
};

export default TelemetryDashboard;