/**
 * Unit tests for DeviceDetails component
 */


import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { DeviceDetails } from '../DeviceDetails';
import { deviceService } from '../../../services/instances';
import type { Device, DeviceCredentials } from '../../../types';

// Mock the device service
vi.mock('../../../services/instances', () => ({
  deviceService: {
    getDeviceCredentials: vi.fn(),
  },
}));

const mockDeviceService = vi.mocked(deviceService);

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

const mockCredentials: DeviceCredentials = {
  id: { id: 'cred-1', entityType: 'DEVICE_CREDENTIALS' },
  deviceId: { id: 'device-1', entityType: 'DEVICE' },
  credentialsType: 'ACCESS_TOKEN',
  credentialsId: 'test-token-123',
};

const mockProps = {
  open: true,
  device: mockDevice,
  onClose: vi.fn(),
  onEdit: vi.fn(),
};

describe('DeviceDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeviceService.getDeviceCredentials.mockResolvedValue(mockCredentials);
  });

  it('renders device details when open', async () => {
    render(<DeviceDetails {...mockProps} />);
    
    expect(screen.getByText('Device Details')).toBeInTheDocument();
    expect(screen.getByText('Test Device')).toBeInTheDocument();
    expect(screen.getByText('Sensor')).toBeInTheDocument();
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByText('Test device description')).toBeInTheDocument();
  });

  it('loads and displays device credentials', async () => {
    render(<DeviceDetails {...mockProps} />);
    
    await waitFor(() => {
      expect(mockDeviceService.getDeviceCredentials).toHaveBeenCalledWith('device-1');
    });
    
    await waitFor(() => {
      expect(screen.getByText('ACCESS_TOKEN')).toBeInTheDocument();
      expect(screen.getByText('test-token-123')).toBeInTheDocument();
    });
  });

  it('displays system information', () => {
    render(<DeviceDetails {...mockProps} />);
    
    expect(screen.getByText('System Information')).toBeInTheDocument();
    expect(screen.getByText('device-1')).toBeInTheDocument();
    expect(screen.getByText('tenant-1')).toBeInTheDocument();
    expect(screen.getByText('profile-1')).toBeInTheDocument();
  });

  it('displays additional information when available', () => {
    render(<DeviceDetails {...mockProps} />);
    
    expect(screen.getByText('Additional Information')).toBeInTheDocument();
    expect(screen.getByText(/"description": "Test device description"/)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    render(<DeviceDetails {...mockProps} />);
    
    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);
    
    expect(mockProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<DeviceDetails {...mockProps} />);
    
    const editButton = screen.getByLabelText('Edit Device');
    fireEvent.click(editButton);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith(mockDevice);
  });

  it('calls onEdit when Edit Device button is clicked', () => {
    render(<DeviceDetails {...mockProps} />);
    
    const editButton = screen.getByRole('button', { name: /edit device/i });
    fireEvent.click(editButton);
    
    expect(mockProps.onEdit).toHaveBeenCalledWith(mockDevice);
  });

  it('handles credentials loading error', async () => {
    const errorMessage = 'Failed to load device credentials';
    mockDeviceService.getDeviceCredentials.mockRejectedValue(new Error(errorMessage));
    
    render(<DeviceDetails {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('shows loading state for credentials', () => {
    // Make the promise never resolve to test loading state
    mockDeviceService.getDeviceCredentials.mockImplementation(() => new Promise(() => {}));
    
    render(<DeviceDetails {...mockProps} />);
    
    expect(screen.getByText('Loading credentials...')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<DeviceDetails {...mockProps} open={false} />);
    
    expect(screen.queryByText('Device Details')).not.toBeInTheDocument();
  });

  it('does not render when no device provided', () => {
    render(<DeviceDetails {...mockProps} device={null} />);
    
    expect(screen.queryByText('Device Details')).not.toBeInTheDocument();
  });

  it('does not show edit button when onEdit not provided', () => {
    render(<DeviceDetails {...mockProps} onEdit={undefined} />);
    
    expect(screen.queryByLabelText('Edit Device')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit device/i })).not.toBeInTheDocument();
  });

  it('formats creation date correctly', () => {
    const testDate = new Date('2023-01-01T12:00:00Z');
    const deviceWithDate = {
      ...mockDevice,
      createdTime: testDate.getTime(),
    };
    
    render(<DeviceDetails {...mockProps} device={deviceWithDate} />);
    
    expect(screen.getByText(testDate.toLocaleString())).toBeInTheDocument();
  });
});