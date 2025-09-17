/**
 * Device assignment dialog for assigning/unassigning devices to/from customers
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
  Typography,
  Chip,
} from '@mui/material';
import { LoadingSpinner } from '../shared';
import { deviceService, customerService } from '../../services/instances';
import { useCustomers } from '../../hooks/useCustomers';
import type { Device } from '../../types';
import type { Customer } from '../../services/customerService';

export interface DeviceAssignmentDialogProps {
  open: boolean;
  device: Device | null;
  onClose: () => void;
  onAssignmentChange: () => void;
}

export function DeviceAssignmentDialog({
  open,
  device,
  onClose,
  onAssignmentChange,
}: DeviceAssignmentDialogProps) {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { customers, loading: customersLoading } = useCustomers({
    pageSize: 100, // Load more customers for selection
    autoLoad: open,
  });

  // Initialize selected customer when device changes
  useEffect(() => {
    if (device) {
      setSelectedCustomerId(device.customerId?.id || '');
    } else {
      setSelectedCustomerId('');
    }
    setError(null);
  }, [device, open]);

  const handleAssign = async () => {
    if (!device || !selectedCustomerId) return;

    try {
      setLoading(true);
      setError(null);

      await deviceService.assignDeviceToCustomer(selectedCustomerId, device.id.id);
      onAssignmentChange();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to assign device';
      setError(errorMessage);
      console.error('Error assigning device:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassign = async () => {
    if (!device) return;

    try {
      setLoading(true);
      setError(null);

      await deviceService.unassignDeviceFromCustomer(device.id.id);
      onAssignmentChange();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unassign device';
      setError(errorMessage);
      console.error('Error unassigning device:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const isAssigned = Boolean(device?.customerId?.id);
  const hasChanges = selectedCustomerId !== (device?.customerId?.id || '');

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="device-assignment-title"
    >
      <DialogTitle id="device-assignment-title">
        {isAssigned ? 'Manage Device Assignment' : 'Assign Device to Customer'}
      </DialogTitle>

      <DialogContent>
        {customersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <LoadingSpinner message="Loading customers..." />
          </Box>
        ) : (
          <Box sx={{ pt: 1 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {device && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Device: <strong>{device.name}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Type: {device.type}
                </Typography>
                {device.customerTitle && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Currently assigned to:
                    </Typography>
                    <Chip
                      label={device.customerTitle}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                )}
              </Box>
            )}

            <FormControl fullWidth disabled={loading || customers.length === 0}>
              <InputLabel>Customer</InputLabel>
              <Select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                label="Customer"
              >
                <MenuItem value="">
                  <em>Unassigned</em>
                </MenuItem>
                {customers.map((customer) => (
                  <MenuItem key={customer.id.id} value={customer.id.id}>
                    {customer.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {customers.length === 0 && !customersLoading && (
              <Alert severity="info" sx={{ mt: 2 }}>
                No customers available. Create a customer first to assign devices.
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        
        {isAssigned && (
          <Button
            onClick={handleUnassign}
            color="warning"
            disabled={loading || customersLoading}
          >
            {loading ? 'Unassigning...' : 'Unassign'}
          </Button>
        )}
        
        <Button
          onClick={handleAssign}
          variant="contained"
          disabled={
            loading || 
            customersLoading || 
            !selectedCustomerId || 
            !hasChanges ||
            customers.length === 0
          }
        >
          {loading ? 'Assigning...' : 'Assign'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}