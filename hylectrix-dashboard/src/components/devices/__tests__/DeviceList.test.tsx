/**
 * Unit tests for DeviceList component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { DeviceList } from '../DeviceList';
import { useDevices } from '../../../hooks/useDevices';
import { useDeviceStatus } from '../../../hooks/useDeviceStatus';
import type { Device } from '../../../types';

// Mock the hooks
vi.mock('../../../hooks/useDevices');
vi.mock('../../../hooks/useDeviceStatus');

const mockUseDevices = vi.mocked(useDevices);
const mockUseDeviceStatus = vi.mocked(useDeviceStatus);

const mockDevice: Device = {
  id: { id: 'device-1', entityType: 'DEVICE' },
  name: 'Test Device',
  type: 'Sensor',
  label: 'Test Label',
  createdTime: Date.now(),
  tenantId: { id: 'tenant-1', entityType: 'TENANT' },
  deviceProfileId: { id: 'profile-1', entityType: 'DEVICE_PROFILE' },
  additionalInfo: {
    description: 'Test device description',
  },
};

const mockProps = {
  onCreateDevice: vi.fn(),
  onEditDevice: vi.fn(),
  onViewDevice: vi.fn(),
};

describe('DeviceList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseDevices.mockReturnValue({
      devices: [mockDevice],
      loading: false,
      error: null,
      totalCount: 1,
      page: 0,
      pageSize: 10,
      searchText: '',
      loadDevices: vi.fn(),
      setPage: vi.fn(),
      setPageSize: vi.fn(),
      setSearchText: vi.fn(),
      refreshDevices: vi.fn(),
      deleteDevice: vi.fn(),
    });

    mockUseDeviceStatus.mockReturnValue({
      deviceStatuses: new Map([
        ['device-1', { deviceId: 'device-1', online: true, lastSeen: Date.now() }]
      ]),
      loading: false,
      error: null,
      refreshStatuses: vi.fn(),
    });
  });

  it('renders device list with devices', () => {
    render(<DeviceList {...mockProps} />);
    
    expect(screen.getByText('Devices')).toBeInTheDocument();
    expect(screen.getByText('Test Device')).toBeInTheDocument();
    expect(screen.getByText('Sensor')).toBeInTheDocument();
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders add device button', () => {
    render(<DeviceList {...mockProps} />);
    
    const addButton = screen.getByRole('button', { name: /add device/i });
    expect(addButton).toBeInTheDocument();
  });

  it('calls onCreateDevice when add button is clicked', () => {
    render(<DeviceList {...mockProps} />);
    
    const addButton = screen.getByRole('button', { name: /add device/i });
    fireEvent.click(addButton);
    
    expect(mockProps.onCreateDevice).toHaveBeenCalledTimes(1);
  });

  it('calls onViewDevice when row is clicked', () => {
    render(<DeviceList {...mockProps} />);
    
    const deviceRow = screen.getByText('Test Device').closest('tr');
    expect(deviceRow).toBeInTheDocument();
    
    if (deviceRow) {
      fireEvent.click(deviceRow);
      expect(mockProps.onViewDevice).toHaveBeenCalledWith(mockDevice);
    }
  });

  it('calls onEditDevice when edit button is clicked', () => {
    render(<DeviceList {...mockProps} />);
    
    const editButton = screen.getByLabelText('Edit Device');
    fireEvent.click(editButton);
    
    expect(mockProps.onEditDevice).toHaveBeenCalledWith(mockDevice);
  });

  it('shows delete confirmation dialog when delete button is clicked', async () => {
    render(<DeviceList {...mockProps} />);
    
    const deleteButton = screen.getByLabelText('Delete Device');
    fireEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(screen.getByText('Delete Device')).toBeInTheDocument();
      expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
    });
  });

  it('renders loading state', () => {
    mockUseDevices.mockReturnValue({
      devices: [],
      loading: true,
      error: null,
      totalCount: 0,
      page: 0,
      pageSize: 10,
      searchText: '',
      loadDevices: vi.fn(),
      setPage: vi.fn(),
      setPageSize: vi.fn(),
      setSearchText: vi.fn(),
      refreshDevices: vi.fn(),
      deleteDevice: vi.fn(),
    });

    render(<DeviceList {...mockProps} />);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error state', () => {
    mockUseDevices.mockReturnValue({
      devices: [],
      loading: false,
      error: 'Failed to load devices',
      totalCount: 0,
      page: 0,
      pageSize: 10,
      searchText: '',
      loadDevices: vi.fn(),
      setPage: vi.fn(),
      setPageSize: vi.fn(),
      setSearchText: vi.fn(),
      refreshDevices: vi.fn(),
      deleteDevice: vi.fn(),
    });

    render(<DeviceList {...mockProps} />);
    
    expect(screen.getByText('Failed to load devices')).toBeInTheDocument();
  });

  it('renders empty state when no devices', () => {
    mockUseDevices.mockReturnValue({
      devices: [],
      loading: false,
      error: null,
      totalCount: 0,
      page: 0,
      pageSize: 10,
      searchText: '',
      loadDevices: vi.fn(),
      setPage: vi.fn(),
      setPageSize: vi.fn(),
      setSearchText: vi.fn(),
      refreshDevices: vi.fn(),
      deleteDevice: vi.fn(),
    });

    render(<DeviceList {...mockProps} />);
    
    expect(screen.getByText('No devices found')).toBeInTheDocument();
  });

  it('handles search input', () => {
    const mockSetSearchText = vi.fn();
    mockUseDevices.mockReturnValue({
      devices: [mockDevice],
      loading: false,
      error: null,
      totalCount: 1,
      page: 0,
      pageSize: 10,
      searchText: '',
      loadDevices: vi.fn(),
      setPage: vi.fn(),
      setPageSize: vi.fn(),
      setSearchText: mockSetSearchText,
      refreshDevices: vi.fn(),
      deleteDevice: vi.fn(),
    });

    render(<DeviceList {...mockProps} />);
    
    const searchInput = screen.getByPlaceholderText('Search devices by name...');
    fireEvent.change(searchInput, { target: { value: 'test search' } });
    
    expect(mockSetSearchText).toHaveBeenCalledWith('test search');
  });
});