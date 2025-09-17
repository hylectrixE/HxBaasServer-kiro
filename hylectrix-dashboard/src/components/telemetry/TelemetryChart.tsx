/**
 * Telemetry chart component for data visualization
 */

import React, { useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  useTheme,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartConfig } from '../../types/telemetry';

interface TelemetryChartProps {
  config: ChartConfig;
  height?: number;
  loading?: boolean;
  error?: string;
}

const DEFAULT_COLORS = [
  '#1976d2',
  '#dc004e',
  '#9c27b0',
  '#673ab7',
  '#3f51b5',
  '#2196f3',
  '#03a9f4',
  '#00bcd4',
  '#009688',
  '#4caf50',
];

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  config,
  height = 400,
  loading = false,
  error,
}) => {
  const theme = useTheme();

  // Combine all series data into chart format
  const chartData = useMemo(() => {
    if (!config.series.length) return [];

    // Get all unique timestamps
    const allTimestamps = new Set<number>();
    config.series.forEach(series => {
      series.data.forEach(point => allTimestamps.add(point.timestamp));
    });

    // Sort timestamps
    const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);

    // Create chart data points
    return sortedTimestamps.map(timestamp => {
      const dataPoint: any = {
        timestamp,
        formattedTime: new Date(timestamp).toLocaleTimeString(),
      };

      // Add values from each series
      config.series.forEach(series => {
        const point = series.data.find(p => p.timestamp === timestamp);
        dataPoint[series.key] = point?.value ?? null;
      });

      return dataPoint;
    });
  }, [config.series]);

  // Custom tooltip formatter
  const formatTooltip = (value: any, name: string) => {
    if (value === null || value === undefined) return ['--', name];
    
    const series = config.series.find(s => s.key === name);
    const unit = series?.unit || '';
    
    if (typeof value === 'number') {
      return [`${value.toFixed(2)}${unit}`, series?.name || name];
    }
    
    return [`${value}${unit}`, series?.name || name];
  };

  // Custom label formatter for tooltip
  const formatLabel = (label: string, payload: readonly any[]) => {
    if (payload && payload.length > 0) {
      const timestamp = payload[0]?.payload?.timestamp;
      if (timestamp) {
        return new Date(timestamp).toLocaleString();
      }
    }
    return label;
  };

  if (error) {
    return (
      <Card>
        <CardHeader title={config.title} />
        <CardContent>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height={height}
            color="error.main"
          >
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardHeader title={config.title} />
        <CardContent>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height={height}
          >
            <Typography variant="body2" color="text.secondary">
              Loading chart data...
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (!chartData.length) {
    return (
      <Card>
        <CardHeader title={config.title} />
        <CardContent>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height={height}
            color="text.secondary"
          >
            <Typography variant="body2">
              No data available for the selected time range
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader 
        title={config.title}
        subheader={
          config.series.length > 0 && (
            <Typography variant="caption" color="text.secondary">
              {config.series.length} series • {chartData.length} data points
            </Typography>
          )
        }
      />
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={chartData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            {config.showGrid !== false && (
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={theme.palette.divider}
              />
            )}
            
            <XAxis
              dataKey="formattedTime"
              stroke={theme.palette.text.secondary}
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            
            <YAxis
              stroke={theme.palette.text.secondary}
              fontSize={12}
              tickLine={false}
              axisLine={false}
              label={config.yAxisLabel ? {
                value: config.yAxisLabel,
                angle: -90,
                position: 'insideLeft',
              } : undefined}
            />
            
            <Tooltip
              formatter={formatTooltip}
              labelFormatter={formatLabel}
              contentStyle={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: theme.shape.borderRadius,
              }}
            />
            
            {config.showLegend !== false && (
              <Legend />
            )}

            {config.series.map((series, index) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.name}
                stroke={series.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default TelemetryChart;