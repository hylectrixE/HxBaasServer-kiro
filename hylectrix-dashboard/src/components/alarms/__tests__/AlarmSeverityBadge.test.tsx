/**
 * Unit tests for AlarmSeverityBadge component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { AlarmSeverityBadge } from '../AlarmSeverityBadge';
import { AlarmSeverity } from '../../../types/thingsboard';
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
import { describe } from 'vitest';

describe('AlarmSeverityBadge', () => {
  it('renders critical severity badge correctly', () => {
    render(<AlarmSeverityBadge severity={AlarmSeverity.CRITICAL} />);
    
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('renders major severity badge correctly', () => {
    render(<AlarmSeverityBadge severity={AlarmSeverity.MAJOR} />);
    
    expect(screen.getByText('Major')).toBeInTheDocument();
  });

  it('renders minor severity badge correctly', () => {
    render(<AlarmSeverityBadge severity={AlarmSeverity.MINOR} />);
    
    expect(screen.getByText('Minor')).toBeInTheDocument();
  });

  it('renders warning severity badge correctly', () => {
    render(<AlarmSeverityBadge severity={AlarmSeverity.WARNING} />);
    
    expect(screen.getByText('Warning')).toBeInTheDocument();
  });

  it('renders indeterminate severity badge correctly', () => {
    render(<AlarmSeverityBadge severity={AlarmSeverity.INDETERMINATE} />);
    
    expect(screen.getByText('Indeterminate')).toBeInTheDocument();
  });

  it('renders unknown severity badge for invalid severity', () => {
    render(<AlarmSeverityBadge severity={'INVALID' as AlarmSeverity} />);
    
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});