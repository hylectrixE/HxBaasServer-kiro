/**
 * Device details component for viewing device information
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Close as CloseIcon,
  DeviceHub as DeviceIcon,
  AccessTime as TimeIcon,
  Label as LabelIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { LoadingSpinner } from '../shared';
import { deviceService } from '../../services/instances';
import { useRoles } from '../../hooks/useRoles';
import { Permissions } from '../../utils/roleUtils';
import type { Device, DeviceCredentials } from '../../types';

export interface DeviceDetailsProps {
  open: boolean;
  device: Device | null;
  onClose: () => void;
  onEdit?: (device: Device) => void;
}

export function DeviceDetails({ open, device, onClose, onEdit }: DeviceDetailsProps) {
  const [deviceCredentials, setDeviceCredentials] = useState<DeviceCredentials | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { hasPermission, isCustomerUser } = useRoles();

  // Load device credentials when device changes (only for admins)
  useEffect(() => {
    const loadDeviceCredentials = async () => {
      if (!device || isCustomerUser()) return;

      try {
        setLoading(true);
        setError(null);
        const credentials = await deviceService.getDeviceCredentials(device.id.id);
        setDeviceCredentials(credentials);
      } catch (err) {
        console.error('Failed to load device credentials:', err);
        setError('Failed to load device credentials');
      } finally {
        setLoading(false);
      }
    };

    if (open && device) {
      loadDeviceCredentials();
    }
  }, [open, device, isCustomerUser]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleEdit = () => {
    if (device && onEdit) {
      onEdit(device);
    }
  };

  if (!device) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="device-details-title"
    >
      <DialogTitle
        id="device-details-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DeviceIcon color="primary" />
          <Typography variant="h6" component="span">
            Device Details
          </Typography>
        </Box>
        <Box>
          {onEdit && hasPermission(Permissions.DEVICE_WRITE) && (
            <Tooltip title="Edit Device">
              <IconButton onClick={handleEdit}>
                <EditIcon />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Close">
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ pt: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Basic Information */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Basic Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <LabelIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Name
                        </Typography>
                      </Box>
                      <Typography variant="body1" fontWeight="medium">
                        {device.name}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <DeviceIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Type
                        </Typography>
                      </Box>
                      <Chip label={device.type} size="small" variant="outlined" />
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {device.label && (
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <LabelIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            Label
                          </Typography>
                        </Box>
                        <Typography variant="body1">
                          {device.label}
                        </Typography>
                      </Box>
                    )}
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <TimeIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Created
                        </Typography>
                      </Box>
                      <Typography variant="body1">
                        {formatDate(device.createdTime)}
                      </Typography>
                    </Box>
                  </Box>
                  
                  {device.additionalInfo?.description && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <DescriptionIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Description
                        </Typography>
                      </Box>
                      <Typography variant="body1">
                        {device.additionalInfo.description}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* System Information - Only show to admins */}
            {!isCustomerUser() && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    System Information
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Device ID
                        </Typography>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {device.id.id}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Tenant ID
                        </Typography>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {device.tenantId.id}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {device.customerId && (
                        <Box sx={{ flex: '1 1 300px' }}>
                          <Typography variant="body2" color="text.secondary">
                            Customer ID
                          </Typography>
                          <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                            {device.customerId.id}
                          </Typography>
                        </Box>
                      )}
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Device Profile ID
                        </Typography>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {device.deviceProfileId.id}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Device Credentials - Only show to admins */}
            {!isCustomerUser() && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Device Credentials
                  </Typography>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                      <LoadingSpinner message="Loading credentials..." size={24} />
                    </Box>
                  ) : deviceCredentials ? (
                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Credentials Type
                        </Typography>
                        <Typography variant="body1">
                          {deviceCredentials.credentialsType}
                        </Typography>
                      </Box>
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Credentials ID
                        </Typography>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {deviceCredentials.credentialsId}
                        </Typography>
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No credentials information available
                    </Typography>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Additional Information */}
            {device.additionalInfo && Object.keys(device.additionalInfo).length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Additional Information
                  </Typography>
                  <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {JSON.stringify(device.additionalInfo, null, 2)}
                    </pre>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {onEdit && hasPermission(Permissions.DEVICE_WRITE) && (
          <Button onClick={handleEdit} variant="contained" startIcon={<EditIcon />}>
            Edit Device
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}