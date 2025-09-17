/**
 * Unit tests for AlarmList component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { AlarmList } from '../AlarmList';

// Mock the useAlarms hook
vi.mock('../../../hooks/useAlarms', () => ({
  useAlarms: vi.fn(() => ({
    alarms: [],
    loading: false,
    error: null,
    totalCount: 0,
    page: 0,
    pageSize: 25,
    searchText: '',
    severityFilter: [],
    statusFilter: [],
    typeFilter: [],
    availableTypes: [],
    setPage: vi.fn(),
    setPageSize: vi.fn(),
    setSearchText: vi.fn(),
    setSeverityFilter: vi.fn(),
    setStatusFilter: vi.fn(),
    setTypeFilter: vi.fn(),
    acknowledgeAlarm: vi.fn(),
    clearAlarm: vi.fn(),
    bulkAcknowledgeAlarms: vi.fn(),
    bulkClearAlarms: vi.fn(),
    refresh: vi.fn(),
  })),
}));

// Mock the DataTable component to avoid MUI complexity
vi.mock('../../shared/DataTable', () => ({
  DataTable: ({ emptyMessage }: { emptyMessage: string }) => (
    <div data-testid="data-table">{emptyMessage}</div>
  ),
}));

// Mock the filter components
vi.mock('../AlarmFilters', () => ({
  AlarmFilters: () => <div data-testid="alarm-filters">Filters</div>,
}));

describe('AlarmList', () => {
  it('renders alarm list with title', () => {
    render(<AlarmList />);
    
    expect(screen.getByText(/Alarms \(0\)/)).toBeInTheDocument();
  });

  it('renders data table', () => {
    render(<AlarmList />);
    
    expect(screen.getByTestId('data-table')).toBeInTheDocument();
  });

  it('renders filters when showFilters is true', () => {
    render(<AlarmList showFilters={true} />);
    
    expect(screen.getByTestId('alarm-filters')).toBeInTheDocument();
  });

  it('does not render filters when showFilters is false', () => {
    render(<AlarmList showFilters={false} />);
    
    expect(screen.queryByTestId('alarm-filters')).not.toBeInTheDocument();
  });

  it('renders refresh button', () => {
    render(<AlarmList />);
    
    expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
  });
});