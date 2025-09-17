/**
 * Main device management component that orchestrates device operations
 */

import { useState } from 'react';
import { Box } from '@mui/material';
import { DeviceList } from './DeviceList';
import { DeviceForm } from './DeviceForm';
import { DeviceDetails } from './DeviceDetails';
import type { Device } from '../../types';

export function DeviceManagement() {
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);


  const handleCreateDevice = () => {
    setEditingDevice(null);
    setFormOpen(true);
  };

  const handleEditDevice = (device: Device) => {
    setEditingDevice(device);
    setFormOpen(true);
    setDetailsOpen(false); // Close details if open
  };

  const handleViewDevice = (device: Device) => {
    setSelectedDevice(device);
    setDetailsOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingDevice(null);
  };

  const handleFormSave = (_device: Device) => {
    setFormOpen(false);
    setEditingDevice(null);
    // Trigger a page refresh to show the new/updated device
    window.location.reload();
  };

  const handleDetailsClose = () => {
    setDetailsOpen(false);
    setSelectedDevice(null);
  };

  const handleDetailsEdit = (device: Device) => {
    handleEditDevice(device);
  };

  return (
    <Box>
      <DeviceList
        onCreateDevice={handleCreateDevice}
        onEditDevice={handleEditDevice}
        onViewDevice={handleViewDevice}
      />

      <DeviceForm
        open={formOpen}
        device={editingDevice}
        onClose={handleFormClose}
        onSave={handleFormSave}
      />

      <DeviceDetails
        open={detailsOpen}
        device={selectedDevice}
        onClose={handleDetailsClose}
        onEdit={handleDetailsEdit}
      />
    </Box>
  );
}