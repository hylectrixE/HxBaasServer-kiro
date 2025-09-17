/**
 * Device list component with pagination and search
 */

import { useState, memo } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  DeviceHub as DeviceIcon,
  Circle as CircleIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { DataTable, ConfirmDialog } from '../shared';
import type { Column } from '../shared';
import { useDevices } from '../../hooks/useDevices';
import { useDeviceStatus } from '../../hooks/useDeviceStatus';
import { useRoles } from '../../hooks/useRoles';
import { Permissions } from '../../utils/roleUtils';
import { DeviceAssignmentDialog } from './DeviceAssignmentDialog';
import type { Device } from '../../types';

export interface DeviceListProps {
  onCreateDevice: () => void;
  onEditDevice: (device: Device) => void;
  onViewDevice: (device: Device) => void;
}

const DeviceList = memo(function DeviceList({
  onCreateDevice,
  onEditDevice,
  onViewDevice,
}: DeviceListProps) {
  const {
    devices,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    setPage,
    setPageSize,
    setSearchText,
    deleteDevice,
    refreshDevices,
  } = useDevices();

  const { deviceStatuses } = useDeviceStatus({ devices });
  const { hasPermission } = useRoles();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<Device | null>(null);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [deviceToAssign, setDeviceToAssign] = useState<Device | null>(null);

  const handleDeleteClick = (device: Device) => {
    setDeviceToDelete(device);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deviceToDelete) {
      try {
        await deleteDevice(deviceToDelete.id.id);
        setDeleteDialogOpen(false);
        setDeviceToDelete(null);
      } catch (error) {
        // Error is handled by the hook
        console.error('Failed to delete device:', error);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setDeviceToDelete(null);
  };

  const handleAssignmentClick = (device: Device) => {
    setDeviceToAssign(device);
    setAssignmentDialogOpen(true);
  };

  const handleAssignmentClose = () => {
    setAssignmentDialogOpen(false);
    setDeviceToAssign(null);
  };

  const handleAssignmentChange = () => {
    // Refresh the device list to show updated assignments
    refreshDevices();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const getDeviceStatus = (deviceId: string) => {
    return deviceStatuses.get(deviceId);
  };

  const columns: Column<Device>[] = [
    {
      id: 'name',
      label: 'Name',
      minWidth: 200,
      format: (value, row) => {
        const status = getDeviceStatus(row.id.id);
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ position: 'relative' }}>
              <DeviceIcon color="primary" />
              <CircleIcon
                sx={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  fontSize: 12,
                  color: status?.online ? 'success.main' : 'error.main',
                }}
              />
            </Box>
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {value}
              </Typography>
              {row.label && (
                <Typography variant="caption" color="text.secondary">
                  {row.label}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      id: 'type',
      label: 'Type',
      minWidth: 120,
      format: (value) => (
        <Chip label={value} size="small" variant="outlined" />
      ),
    },
    {
      id: 'createdTime',
      label: 'Created',
      minWidth: 120,
      format: (value) => formatDate(value),
    },
    {
      id: 'status',
      label: 'Status',
      minWidth: 120,
      format: (_, row) => {
        const status = getDeviceStatus(row.id.id);
        return (
          <Chip
            label={status?.online ? 'Online' : 'Offline'}
            size="small"
            color={status?.online ? 'success' : 'error'}
            variant="outlined"
          />
        );
      },
    },
    {
      id: 'customerTitle',
      label: 'Customer',
      minWidth: 150,
      format: (value, row) => {
        // Debug: Log the row data to see what we have
        console.log('Device row data:', row);
        console.log('Customer title:', row.customerTitle);
        console.log('Customer ID:', row.customerId);

        if (row.customerTitle) {
          return (
            <Chip
              label={row.customerTitle}
              size="small"
              color="primary"
              variant="outlined"
            />
          );
        }
        return (
          <Chip
            label="Unassigned"
            size="small"
            color="default"
            variant="outlined"
          />
        );
      },
    },
    {
      id: 'device-actions',
      label: 'Actions',
      minWidth: 200,
      align: 'center',
      format: (_, row) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="View Details">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onViewDevice(row);
              }}
            >
              <ViewIcon />
            </IconButton>
          </Tooltip>
          {hasPermission(Permissions.DEVICE_WRITE) && (
            <>
              <Tooltip title="Assign/Unassign Customer">
                <IconButton
                  size="small"
                  color="info"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAssignmentClick(row);
                  }}
                >
                  <AssignmentIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit Device">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditDevice(row);
                  }}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
          {hasPermission(Permissions.DEVICE_DELETE) && (
            <Tooltip title="Delete Device">
              <IconButton
                size="small"
                color="error"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(row);
                }}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          Devices
        </Typography>
        {hasPermission(Permissions.DEVICE_WRITE) && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreateDevice}
          >
            Add Device
          </Button>
        )}
      </Box>

      <DataTable
        columns={columns}
        data={devices}
        loading={loading}
        error={error || undefined}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search devices by name..."
        emptyMessage="No devices found"
        rowKey="id"
        onRowClick={onViewDevice}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Device"
        message={`Are you sure you want to delete the device "${deviceToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <DeviceAssignmentDialog
        open={assignmentDialogOpen}
        device={deviceToAssign}
        onClose={handleAssignmentClose}
        onAssignmentChange={handleAssignmentChange}
      />
    </Box>
  );
});

export { DeviceList };