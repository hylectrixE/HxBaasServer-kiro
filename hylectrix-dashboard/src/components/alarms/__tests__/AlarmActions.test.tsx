/**
 * Unit tests for AlarmActions component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { AlarmActions } from '../AlarmActions';
import { AlarmInfo, AlarmStatus, AlarmSeverity } from '../../../types/thingsboard';
import { it } from 'node:test';
import { it } from 'node:test';
import { it } from 'node:test';
import { beforeEach } from 'node:test';
import { describe } from 'node:test';

// Mock alarm data
const mockAlarm: AlarmInfo = {
  id: { id: 'alarm-1', entityType: 'ALARM' },
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  type: 'Temperature High',
  originator: { id: 'device-1', entityType: 'DEVICE' },
  originatorName: 'Temperature Sensor 1',
  severity: AlarmSeverity.CRITICAL,
  status: AlarmStatus.ACTIVE_UNACK,
  acknowledged: false,
  cleared: false,
  startTs: Date.now(),
};

const mockClearedAlarm: AlarmInfo = {
  ...mockAlarm,
  status: AlarmStatus.CLEARED_ACK,
  cleared: true,
};

describe('AlarmActions', () => {
  const mockOnAcknowledge = vi.fn();
  const mockOnClear = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders actions button when actions are available', () => {
    render(
      <AlarmActions
        alarm={mockAlarm}
        onAcknowledge={mockOnAcknowledge}
        onClear={mockOnClear}
      />
    );

    expect(screen.getByRole('button', { name: /actions/i })).toBeInTheDocument();
  });

  it('does not render when no actions are available', () => {
    const { container } = render(
      <AlarmActions alarm={mockClearedAlarm} />
    );

    expect(container.firstChild).toBeNull();
  });

  it('disables actions when disabled prop is true', () => {
    render(
      <AlarmActions
        alarm={mockAlarm}
        onAcknowledge={mockOnAcknowledge}
        onClear={mockOnClear}
        disabled={true}
      />
    );

    const actionsButton = screen.getByRole('button', { name: /actions/i });
    expect(actionsButton).toBeDisabled();
  });
});