/**
 * Unit tests for AlarmStatusBadge component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { AlarmStatusBadge } from '../AlarmStatusBadge';
import { AlarmStatus } from '../../../types/thingsboard';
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
import { describe } from 'vitest';

describe('AlarmStatusBadge', () => {
  it('renders active unacknowledged status badge correctly', () => {
    render(<AlarmStatusBadge status={AlarmStatus.ACTIVE_UNACK} />);
    
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('renders active acknowledged status badge correctly', () => {
    render(<AlarmStatusBadge status={AlarmStatus.ACTIVE_ACK} />);
    
    expect(screen.getByText('Acknowledged')).toBeInTheDocument();
  });

  it('renders cleared unacknowledged status badge correctly', () => {
    render(<AlarmStatusBadge status={AlarmStatus.CLEARED_UNACK} />);
    
    expect(screen.getByText('Cleared (Unack)')).toBeInTheDocument();
  });

  it('renders cleared acknowledged status badge correctly', () => {
    render(<AlarmStatusBadge status={AlarmStatus.CLEARED_ACK} />);
    
    expect(screen.getByText('Cleared')).toBeInTheDocument();
  });

  it('renders unknown status badge for invalid status', () => {
    render(<AlarmStatusBadge status={'INVALID' as AlarmStatus} />);
    
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});