/**
 * Tests for ConnectionStatus component
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ConnectionStatusIndicator from '../ConnectionStatus';
import type { ConnectionStatus } from '../../../types/telemetry';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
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
import { it } from 'vitest';
import { expect } from 'vitest';
import { it } from 'vitest';
import { describe } from 'vitest';

const theme = createTheme();

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('ConnectionStatusIndicator', () => {
  it('renders connected status', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="CONNECTED" />
    );
    
    expect(screen.getByText('Connected')).toBeInTheDocument();
  });

  it('renders disconnected status', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="DISCONNECTED" />
    );
    
    expect(screen.getByText('Disconnected')).toBeInTheDocument();
  });

  it('renders connecting status with loading indicator', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="CONNECTING" />
    );
    
    expect(screen.getByText('Connecting')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error status', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="ERROR" />
    );
    
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('renders reconnecting status', () => {
    renderWithTheme(
      <ConnectionStatusIndicator status="RECONNECTING" />
    );
    
    expect(screen.getByText('Reconnecting')).toBeInTheDocument();
  });

  it('shows last update time in tooltip', async () => {
    const lastUpdate = new Date(Date.now() - 30000); // 30 seconds ago
    
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="CONNECTED" 
        lastUpdate={lastUpdate}
      />
    );
    
    const chip = screen.getByText('Connected');
    fireEvent.mouseOver(chip);
    
    // Tooltip should appear with last update info
    expect(await screen.findByText(/Last update:/)).toBeInTheDocument();
  });

  it('shows error message in tooltip', async () => {
    const errorMessage = 'Connection failed';
    
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="ERROR" 
        errorMessage={errorMessage}
      />
    );
    
    const chip = screen.getByText('Error');
    fireEvent.mouseOver(chip);
    
    expect(await screen.findByText(`Error: ${errorMessage}`)).toBeInTheDocument();
  });

  it('calls onRetry when error status is clicked', () => {
    const onRetry = jest.fn();
    
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="ERROR" 
        onRetry={onRetry}
      />
    );
    
    const chip = screen.getByText('Error');
    fireEvent.click(chip);
    
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders compact version', () => {
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="CONNECTED" 
        compact={true}
      />
    );
    
    // Should not show text, only icon
    expect(screen.queryByText('Connected')).not.toBeInTheDocument();
    // Icon should be present (check for svg element instead of testId)
    const svgElement = screen.getByRole('img', { hidden: true });
    expect(svgElement).toBeInTheDocument();
  });

  it('formats recent update time correctly', async () => {
    const lastUpdate = new Date(Date.now() - 30000); // 30 seconds ago
    
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="CONNECTED" 
        lastUpdate={lastUpdate}
      />
    );
    
    const chip = screen.getByText('Connected');
    fireEvent.mouseOver(chip);
    
    expect(await screen.findByText(/Just now|ago/)).toBeInTheDocument();
  });

  it('shows retry instruction for error status in tooltip', async () => {
    const onRetry = jest.fn();
    
    renderWithTheme(
      <ConnectionStatusIndicator 
        status="ERROR" 
        onRetry={onRetry}
      />
    );
    
    const chip = screen.getByText('Error');
    fireEvent.mouseOver(chip);
    
    expect(await screen.findByText('Click to retry connection')).toBeInTheDocument();
  });
});