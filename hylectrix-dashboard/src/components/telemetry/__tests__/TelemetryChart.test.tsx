/**
 * Tests for TelemetryChart component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TelemetryChart from '../TelemetryChart';
import type { ChartConfig } from '../../../types/telemetry';

const theme = createTheme();

const mockChartConfig: ChartConfig = {
  title: 'Test Chart',
  series: [
    {
      key: 'temperature',
      name: 'Temperature',
      data: [
        { timestamp: 1000, value: 25.5, formattedTime: '10:00:01' },
        { timestamp: 2000, value: 26.0, formattedTime: '10:00:02' },
        { timestamp: 3000, value: 25.8, formattedTime: '10:00:03' },
      ],
      unit: '°C',
      color: '#1976d2',
    },
    {
      key: 'humidity',
      name: 'Humidity',
      data: [
        { timestamp: 1000, value: 60, formattedTime: '10:00:01' },
        { timestamp: 2000, value: 62, formattedTime: '10:00:02' },
        { timestamp: 3000, value: 61, formattedTime: '10:00:03' },
      ],
      unit: '%',
      color: '#dc004e',
    },
  ],
  timeRange: {
    start: 1000,
    end: 3000,
  },
  showLegend: true,
  showGrid: true,
  yAxisLabel: 'Value',
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('TelemetryChart', () => {
  it('renders chart with title', () => {
    renderWithTheme(<TelemetryChart config={mockChartConfig} />);
    
    expect(screen.getByText('Test Chart')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    renderWithTheme(<TelemetryChart config={mockChartConfig} loading={true} />);
    
    expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
  });

  it('shows error state', () => {
    const errorMessage = 'Failed to load chart data';
    renderWithTheme(<TelemetryChart config={mockChartConfig} error={errorMessage} />);
    
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('shows no data message when series are empty', () => {
    const emptyConfig: ChartConfig = {
      ...mockChartConfig,
      series: [],
    };
    
    renderWithTheme(<TelemetryChart config={emptyConfig} />);
    
    expect(screen.getByText('No data available for the selected time range')).toBeInTheDocument();
  });

  it('displays series count in subheader', () => {
    renderWithTheme(<TelemetryChart config={mockChartConfig} />);
    
    expect(screen.getByText(/2 series • 3 data points/)).toBeInTheDocument();
  });

  it('applies custom height', () => {
    const { container } = renderWithTheme(
      <TelemetryChart config={mockChartConfig} height={600} />
    );
    
    // Check if ResponsiveContainer has the correct height
    const chartContainer = container.querySelector('.recharts-responsive-container');
    expect(chartContainer).toHaveStyle({ height: '600px' });
  });
});