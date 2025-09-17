/**
 * Tests for TelemetryDisplay component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TelemetryDisplay from '../TelemetryDisplay';
import type { TelemetryData } from '../../../types/telemetry';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { describe } from 'vitest';

const theme = createTheme();

const mockTelemetryData: TelemetryData = {
  temperature: [
    { ts: Date.now() - 1000, value: 25.5 },
    { ts: Date.now(), value: 26.0 },
  ],
  humidity: [
    { ts: Date.now() - 1000, value: 60 },
    { ts: Date.now(), value: 62 },
  ],
  pressure: [
    { ts: Date.now(), value: 1013.25 },
  ],
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('TelemetryDisplay', () => {
  it('renders telemetry values', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={mockTelemetryData}
      />
    );
    
    expect(screen.getByText('Current Values')).toBeInTheDocument();
    expect(screen.getByText('26')).toBeInTheDocument(); // Latest temperature
    expect(screen.getByText('62')).toBeInTheDocument(); // Latest humidity
    expect(screen.getByText('1013.25')).toBeInTheDocument(); // Pressure
  });

  it('shows loading state', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={{}}
        loading={true}
      />
    );
    
    // Should show skeleton loaders
    expect(screen.getByText('Current Values')).toBeInTheDocument();
    // Check for MUI Skeleton components by class or other attributes
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('shows error state', () => {
    const errorMessage = 'Failed to load telemetry data';
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={{}}
        error={errorMessage}
      />
    );
    
    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('shows no data message when data is empty', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={{}}
      />
    );
    
    expect(screen.getByText('No telemetry data available')).toBeInTheDocument();
  });

  it('applies custom labels and units', () => {
    const keyLabels = {
      temperature: 'Temperature',
      humidity: 'Humidity Level',
    };
    
    const keyUnits = {
      temperature: '°C',
      humidity: '%',
    };
    
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={mockTelemetryData}
        keyLabels={keyLabels}
        keyUnits={keyUnits}
      />
    );
    
    expect(screen.getByText('Temperature')).toBeInTheDocument();
    expect(screen.getByText('Humidity Level')).toBeInTheDocument();
    expect(screen.getByText('26 °C')).toBeInTheDocument();
    expect(screen.getByText('62 %')).toBeInTheDocument();
  });

  it('limits displayed items when maxItems is set', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={mockTelemetryData}
        maxItems={2}
      />
    );
    
    // Should only show 2 items (humidity and pressure, alphabetically sorted)
    expect(screen.getByText('humidity')).toBeInTheDocument();
    expect(screen.getByText('pressure')).toBeInTheDocument();
    expect(screen.queryByText('temperature')).not.toBeInTheDocument();
  });

  it('shows timestamps when enabled', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={mockTelemetryData}
        showTimestamp={true}
      />
    );
    
    expect(screen.getByText('Just now')).toBeInTheDocument();
  });

  it('hides timestamps when disabled', () => {
    renderWithTheme(
      <TelemetryDisplay
        title="Current Values"
        data={mockTelemetryData}
        showTimestamp={false}
      />
    );
    
    expect(screen.queryByText('Just now')).not.toBeInTheDocument();
  });

  it('formats boolean values correctly', () => {
    const booleanData: TelemetryData = {
      active: [{ ts: Date.now(), value: true }],
      enabled: [{ ts: Date.now(), value: false }],
    };
    
    renderWithTheme(
      <TelemetryDisplay
        title="Boolean Values"
        data={booleanData}
      />
    );
    
    expect(screen.getByText('True')).toBeInTheDocument();
    expect(screen.getByText('False')).toBeInTheDocument();
  });
});