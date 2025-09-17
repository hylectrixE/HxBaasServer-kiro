/**
 * Telemetry display component for showing current values
 */

import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Skeleton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Schedule,
} from '@mui/icons-material';
import type { TelemetryData } from '../../types/telemetry';

interface TelemetryValue {
  key: string;
  value: string | number | boolean;
  timestamp: number;
  unit?: string;
  label?: string;
  previousValue?: string | number | boolean;
}

interface TelemetryDisplayProps {
  title: string;
  data: TelemetryData;
  loading?: boolean;
  error?: string;
  showTimestamp?: boolean;
  showTrend?: boolean;
  keyLabels?: Record<string, string>;
  keyUnits?: Record<string, string>;
  maxItems?: number;
}

export const TelemetryDisplay: React.FC<TelemetryDisplayProps> = ({
  title,
  data,
  loading = false,
  error,
  showTimestamp = true,
  showTrend = false,
  keyLabels = {},
  keyUnits = {},
  maxItems,
}) => {
  // Convert telemetry data to display format
  const telemetryValues: TelemetryValue[] = React.useMemo(() => {
    const values: TelemetryValue[] = [];

    Object.entries(data).forEach(([key, dataPoints]) => {
      if (dataPoints && dataPoints.length > 0) {
        // Sort by timestamp and get latest value
        const sortedPoints = [...dataPoints].sort((a, b) => b.ts - a.ts);
        const latest = sortedPoints[0];
        const previous = sortedPoints[1];

        values.push({
          key,
          value: latest.value,
          timestamp: latest.ts,
          unit: keyUnits[key],
          label: keyLabels[key] || key,
          previousValue: previous?.value,
        });
      }
    });

    // Sort by key name and limit if specified
    values.sort((a, b) => (a.label || '').localeCompare(b.label || ''));
    
    if (maxItems && values.length > maxItems) {
      return values.slice(0, maxItems);
    }

    return values;
  }, [data, keyLabels, keyUnits, maxItems]);

  // Format value for display
  const formatValue = (value: string | number | boolean, unit?: string): string => {
    if (typeof value === 'boolean') {
      return value ? 'True' : 'False';
    }
    
    if (typeof value === 'number') {
      // Format numbers with appropriate precision
      const formatted = value % 1 === 0 ? value.toString() : value.toFixed(2);
      return unit ? `${formatted} ${unit}` : formatted;
    }
    
    return unit ? `${value} ${unit}` : String(value);
  };

  // Get trend indicator
  const getTrendIndicator = (current: string | number | boolean, previous?: string | number | boolean) => {
    if (!showTrend || previous === undefined || typeof current !== 'number' || typeof previous !== 'number') {
      return null;
    }

    if (current > previous) {
      return <TrendingUp color="success" fontSize="small" />;
    } else if (current < previous) {
      return <TrendingDown color="error" fontSize="small" />;
    } else {
      return <TrendingFlat color="disabled" fontSize="small" />;
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - timestamp;

    if (diff < 60000) {
      return 'Just now';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}m ago`;
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (error) {
    return (
      <Card>
        <CardHeader title={title} />
        <CardContent>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            minHeight={120}
          >
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader 
        title={title}
        subheader={
          !loading && telemetryValues.length > 0 && (
            <Typography variant="caption" color="text.secondary">
              {telemetryValues.length} telemetry keys
            </Typography>
          )
        }
      />
      <CardContent>
        {loading ? (
          <Box display="flex" flexWrap="wrap" gap={2}>
            {[...Array(4)].map((_, index) => (
              <Box key={index} minWidth={200} flex={1}>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="40%" />
                <Skeleton variant="text" width="80%" />
              </Box>
            ))}
          </Box>
        ) : telemetryValues.length === 0 ? (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            minHeight={120}
          >
            <Typography variant="body2" color="text.secondary">
              No telemetry data available
            </Typography>
          </Box>
        ) : (
          <Box display="flex" flexWrap="wrap" gap={2}>
            {telemetryValues.map((item) => (
              <Box
                key={item.key}
                sx={{
                  minWidth: 200,
                  flex: 1,
                  p: 2,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  backgroundColor: 'background.default',
                }}
              >
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Typography variant="subtitle2" color="text.secondary" noWrap>
                    {item.label}
                  </Typography>
                  {getTrendIndicator(item.value, item.previousValue)}
                </Box>
                
                <Typography variant="h6" component="div" sx={{ mb: 1 }}>
                  {formatValue(item.value, item.unit)}
                </Typography>
                
                {showTimestamp && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Schedule fontSize="small" color="disabled" />
                    <Typography variant="caption" color="text.secondary">
                      {formatTimestamp(item.timestamp)}
                    </Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default TelemetryDisplay;