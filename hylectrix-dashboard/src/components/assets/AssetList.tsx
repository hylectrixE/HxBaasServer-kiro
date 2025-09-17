/**
 * Asset list component with search and filtering
 */

import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Tooltip,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  AccountTree as AssetIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { DataTable, ConfirmDialog } from '../shared';
import type { Column } from '../shared';
import { useAssets } from '../../hooks/useAssets';
import { useRoles } from '../../hooks/useRoles';
import { Permissions } from '../../utils/roleUtils';
import type { Asset } from '../../types';

export interface AssetListProps {
  onCreateAsset?: () => void;
  onEditAsset?: (asset: Asset) => void;
  onViewAsset: (asset: Asset) => void;
}

export function AssetList({
  onCreateAsset,
  onEditAsset,
  onViewAsset,
}: AssetListProps) {
  const {
    assets,
    loading,
    error,
    totalCount,
    page,
    pageSize,
    searchText,
    assetType,
    assetTypes,
    setPage,
    setPageSize,
    setSearchText,
    setAssetType,
    deleteAsset,
  } = useAssets();

  const { hasPermission } = useRoles();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);

  const handleDeleteClick = (asset: Asset) => {
    setAssetToDelete(asset);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (assetToDelete) {
      try {
        await deleteAsset(assetToDelete.id.id);
        setDeleteDialogOpen(false);
        setAssetToDelete(null);
      } catch (error) {
        // Error is handled by the hook
        console.error('Failed to delete asset:', error);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setAssetToDelete(null);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const columns: Column<Asset>[] = [
    {
      id: 'name',
      label: 'Name',
      minWidth: 200,
      format: (value, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AssetIcon color="primary" />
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
      ),
    },
    {
      id: 'type',
      label: 'Type',
      minWidth: 120,
      format: (value) => (
        <Chip 
          label={value} 
          size="small" 
          variant="outlined"
          icon={<BusinessIcon />}
        />
      ),
    },
    {
      id: 'createdTime',
      label: 'Created',
      minWidth: 120,
      format: (value) => formatDate(value),
    },
    {
      id: 'customerId.id',
      label: 'Customer',
      minWidth: 120,
      format: (value) => (
        <Chip
          label={value ? 'Assigned' : 'Unassigned'}
          size="small"
          color={value ? 'success' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      id: 'asset-actions',
      label: 'Actions',
      minWidth: 150,
      align: 'center',
      format: (_, row) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="View Details">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onViewAsset(row);
              }}
            >
              <ViewIcon />
            </IconButton>
          </Tooltip>
          {onEditAsset && hasPermission(Permissions.ASSET_WRITE) && (
            <Tooltip title="Edit Asset">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditAsset(row);
                }}
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission(Permissions.ASSET_DELETE) && (
            <Tooltip title="Delete Asset">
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
          Assets
        </Typography>
        {onCreateAsset && hasPermission(Permissions.ASSET_WRITE) && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreateAsset}
          >
            Add Asset
          </Button>
        )}
      </Box>

      {/* Asset Type Filter */}
      <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Asset Type</InputLabel>
          <Select
            value={assetType}
            label="Asset Type"
            onChange={(e) => setAssetType(e.target.value)}
          >
            <MenuItem value="">All Types</MenuItem>
            {assetTypes.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {assetType && (
          <Typography variant="body2" color="text.secondary">
            Showing assets of type: <strong>{assetType}</strong>
          </Typography>
        )}
      </Box>

      <DataTable
        columns={columns}
        data={assets}
        loading={loading}
        error={error || undefined}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search assets by name..."
        emptyMessage="No assets found"
        rowKey="id"
        onRowClick={onViewAsset}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Asset"
        message={`Are you sure you want to delete the asset "${assetToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </Box>
  );
}