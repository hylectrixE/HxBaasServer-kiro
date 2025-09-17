/**
 * Unit tests for DeviceForm component
 */


import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { DeviceForm } from '../DeviceForm';
import { deviceService } from '../../../services/instances';
import type { Device } from '../../../types';

// Mock the device service
vi.mock('../../../services/instances', () => ({
  deviceService: {
    getDeviceTypes: vi.fn(),
    saveDevice: vi.fn(),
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

const mockProps = {
  open: true,
  device: null,
  onClose: vi.fn(),
  onSave: vi.fn(),
};

describe('DeviceForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockDeviceService.getDeviceTypes.mockResolvedValue(['Sensor', 'Gateway', 'Controller']);
    mockDeviceService.saveDevice.mockResolvedValue(mockDevice);
  });

  it('renders create form when no device provided', async () => {
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Create New Device')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Device Name')).toBeInTheDocument();
    expect(screen.getByText('Device Type')).toBeInTheDocument();
    expect(screen.getAllByText('Label')[0]).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('renders edit form when device provided', async () => {
    render(<DeviceForm {...mockProps} device={mockDevice} />);
    
    await waitFor(() => {
      expect(screen.getByText('Edit Device')).toBeInTheDocument();
    });
    
    expect(screen.getByDisplayValue('Test Device')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Label')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test device description')).toBeInTheDocument();
  });

  it('loads device types on open', async () => {
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(mockDeviceService.getDeviceTypes).toHaveBeenCalledTimes(1);
    });
  });

  it('validates required fields', async () => {
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Create New Device')).toBeInTheDocument();
    });
    
    const createButton = screen.getByRole('button', { name: /create/i });
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(screen.getByText('Device name is required')).toBeInTheDocument();
    });
  });

  it('saves device with valid data', async () => {
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Create New Device')).toBeInTheDocument();
    });
    
    // Fill in the form
    const nameInput = screen.getByRole('textbox', { name: /device name/i });
    const labelInput = screen.getByRole('textbox', { name: /label/i });
    const descriptionInput = screen.getByRole('textbox', { name: /description/i });
    
    fireEvent.change(nameInput, { target: { value: 'New Device' } });
    fireEvent.change(labelInput, { target: { value: 'New Label' } });
    fireEvent.change(descriptionInput, { target: { value: 'New Description' } });
    
    // Select device type by finding the combobox and clicking it
    const typeSelect = screen.getByRole('combobox');
    fireEvent.mouseDown(typeSelect);
    
    await waitFor(() => {
      const sensorOption = screen.getByText('Sensor');
      fireEvent.click(sensorOption);
    });
    
    // Submit form
    const createButton = screen.getByRole('button', { name: /create/i });
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(mockDeviceService.saveDevice).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'New Device',
          type: 'Sensor',
          label: 'New Label',
          additionalInfo: expect.objectContaining({
            description: 'New Description',
          }),
        })
      );
      expect(mockProps.onSave).toHaveBeenCalledWith(mockDevice);
    });
  });

  it('calls onClose when cancel button is clicked', async () => {
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Create New Device')).toBeInTheDocument();
    });
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);
    
    expect(mockProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('handles save error', async () => {
    const errorMessage = 'Failed to save device';
    mockDeviceService.saveDevice.mockRejectedValue(new Error(errorMessage));
    
    render(<DeviceForm {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Create New Device')).toBeInTheDocument();
    });
    
    // Fill in required fields
    const nameInput = screen.getByRole('textbox', { name: /device name/i });
    fireEvent.change(nameInput, { target: { value: 'New Device' } });
    
    const typeSelect = screen.getByRole('combobox');
    fireEvent.mouseDown(typeSelect);
    
    await waitFor(() => {
      const sensorOption = screen.getByText('Sensor');
      fireEvent.click(sensorOption);
    });
    
    // Submit form
    const createButton = screen.getByRole('button', { name: /create/i });
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('does not render when closed', () => {
    render(<DeviceForm {...mockProps} open={false} />);
    
    expect(screen.queryByText('Create New Device')).not.toBeInTheDocument();
    expect(screen.queryByText('Edit Device')).not.toBeInTheDocument();
  });
});