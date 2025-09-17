/**
 * Integration tests for telemetry components
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TelemetryDisplay from '../TelemetryDisplay';
import ConnectionStatusIndicator from '../ConnectionStatus';
import type { TelemetryData } from '../../../types/telemetry';

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('Telemetry Integration', () => {
  it('renders telemetry display with data', () => {
    const mockData: TelemetryData = {
      temperature: [{ ts: Date.now(), value: 25.5 }],
      humidity: [{ ts: Date.now(), value: 60 }],
    };

    renderWithTheme(
      <TelemetryDisplay
        title="Device Telemetry"
        data={mockData}
      />
    );

    expect(screen.getByText('Device Telemetry')).toBeInTheDocument();
    expect(screen.getByText('25.5')).toBeInTheDocument();
    expect(screen.getByText('60')).toBeInTheDocument();
  });

  it('renders connection status indicator', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="CONNECTED" />
    );

    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('handles empty telemetry data', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Empty Data"
        data={{}}
      />
    );

    expect(screen.getByText('Empty Data')).toBeInTheDocument();
    expect(screen.getByText('No telemetry data available')).toBeInTheDocument();
  });

  it('shows error state in connection status', () => {
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="ERROR" 
        errorMessage="Connection failed"
      />
    );

    expect(screen.getByText('Error')).toBeInTheDocument();
  });
});