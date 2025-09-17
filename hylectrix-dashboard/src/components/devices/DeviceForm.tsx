/**
 * Device form component for creating and editing devices
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { LoadingSpinner } from '../shared';
import { deviceService } from '../../services/instances';
import type { Device, EntityId } from '../../types';

export interface DeviceFormProps {
  open: boolean;
  device?: Device | null;
  onClose: () => void;
  onSave: (device: Device) => void;
}

interface DeviceFormData {
  name: string;
  deviceProfileId: string;
  label: string;
  description: string;
}

interface DeviceProfile {
  id: string;
  name: string;
}

export function DeviceForm({ open, device, onClose, onSave }: DeviceFormProps) {
  const [formData, setFormData] = useState<DeviceFormData>({
    name: '',
    deviceProfileId: '',
    label: '',
    description: '',
  });
  const [deviceProfiles, setDeviceProfiles] = useState<DeviceProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(device);

  // Load device profiles on component mount
  useEffect(() => {
    const loadDeviceProfiles = async () => {
      try {
        setLoading(true);
        setError(null);
        const profiles = await deviceService.getDeviceProfiles();
        
        if (profiles.length === 0) {
          setError('No device profiles available. Please create a device profile first.');
          setDeviceProfiles([]);
        } else {
          setDeviceProfiles(profiles);
        }
      } catch (err) {
        console.error('Failed to load device profiles:', err);
        setError('Failed to load device profiles. Please check your connection and try again.');
        setDeviceProfiles([]);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      loadDeviceProfiles();
    }
  }, [open]);

  // Initialize form data when device changes
  useEffect(() => {
    if (device) {
      setFormData({
        name: device.name || '',
        deviceProfileId: device.deviceProfileId?.id || '',
        label: device.label || '',
        description: device.additionalInfo?.description || '',
      });
    } else {
      setFormData({
        name: '',
        deviceProfileId: '',
        label: '',
        description: '',
      });
    }
    setError(null);
  }, [device, open]);

  const handleInputChange = (field: keyof DeviceFormData) => (
    event: React.ChangeEvent<HTMLInputElement> | { target: { value: unknown } }
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value as string,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError('Device name is required');
      return false;
    }
    if (!formData.deviceProfileId.trim()) {
      setError('Device profile is required');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError(null);

      // Find the selected device profile to get its name
      const selectedProfile = deviceProfiles.find(p => p.id === formData.deviceProfileId);
      
      const deviceData: Partial<Device> = {
        name: formData.name.trim(),
        type: selectedProfile?.name || 'Unknown',
        label: formData.label.trim() || undefined,
        deviceProfileId: { 
          id: formData.deviceProfileId, 
          entityType: 'DEVICE_PROFILE' 
        } as EntityId,
        additionalInfo: {
          ...(device?.additionalInfo || {}),
          description: formData.description.trim() || undefined,
        },
      };

      // Only include id for existing devices
      if (device?.id) {
        deviceData.id = device.id;
      }

      const savedDevice = await deviceService.saveDevice(deviceData as Device);
      onSave(savedDevice);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save device';
      setError(errorMessage);
      console.error('Error saving device:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="device-form-title"
    >
      <DialogTitle id="device-form-title">
        {isEditing ? 'Edit Device' : 'Create New Device'}
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <LoadingSpinner message="Loading device profiles..." />
          </Box>
        ) : (
          <Box sx={{ pt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: '1 1 300px', minWidth: '200px' }}>
                  <TextField
                    fullWidth
                    label="Device Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    required
                    disabled={saving}
                    helperText="Enter a unique name for the device"
                  />
                </Box>

                <Box sx={{ flex: '1 1 300px', minWidth: '200px' }}>
                  <FormControl fullWidth required disabled={saving || deviceProfiles.length === 0}>
                    <InputLabel>Device Profile</InputLabel>
                    <Select
                      value={formData.deviceProfileId}
                      onChange={handleInputChange('deviceProfileId')}
                      label="Device Profile"
                    >
                      {deviceProfiles.map((profile) => (
                        <MenuItem key={profile.id} value={profile.id}>
                          {profile.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <TextField
                fullWidth
                label="Label"
                value={formData.label}
                onChange={handleInputChange('label')}
                disabled={saving}
                helperText="Optional display label for the device"
              />

              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={handleInputChange('description')}
                multiline
                rows={3}
                disabled={saving}
                helperText="Optional description of the device"
              />
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={loading || saving || deviceProfiles.length === 0}
        >
          {saving ? 'Saving...' : isEditing ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}