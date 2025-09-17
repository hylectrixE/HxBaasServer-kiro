/**
 * Asset management component that combines list, details, and relationships
 */

import { useState } from 'react';
import { Box, Paper } from '@mui/material';
import { AssetList } from './AssetList';
import { AssetDetails } from './AssetDetails';
import { AssetRelationships } from './AssetRelationships';
import { AssetForm } from './AssetForm';
import { AssetManagementAccess } from '../auth';
import type { Asset } from '../../types';

export function AssetManagement() {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  const handleViewAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setDetailsDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsDialogOpen(false);
    setSelectedAsset(null);
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setFormOpen(true);
    setDetailsDialogOpen(false); // Close details if open
  };

  const handleCreateAsset = () => {
    setEditingAsset(null);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingAsset(null);
  };

  const handleFormSave = (_asset: Asset) => {
    setFormOpen(false);
    setEditingAsset(null);
    // The asset list will automatically refresh due to the useAssets hook
  };

  const handleDetailsEdit = (asset: Asset) => {
    handleEditAsset(asset);
  };

  return (
    <AssetManagementAccess>
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', gap: 3, flex: 1 }}>
          {/* Asset List */}
          <Box sx={{ flex: selectedAsset ? 2 : 1 }}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <AssetList
                onCreateAsset={handleCreateAsset}
                onEditAsset={handleEditAsset}
                onViewAsset={handleViewAsset}
              />
            </Paper>
          </Box>

          {/* Asset Relationships Panel */}
          {selectedAsset && (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <AssetRelationships asset={selectedAsset} />
            </Box>
          )}
        </Box>

        {/* Asset Details Dialog */}
        <AssetDetails
          open={detailsDialogOpen}
          asset={selectedAsset}
          onClose={handleCloseDetails}
          onEdit={handleDetailsEdit}
        />

        {/* Asset Form Dialog */}
        <AssetForm
          open={formOpen}
          asset={editingAsset}
          onClose={handleFormClose}
          onSave={handleFormSave}
        />
      </Box>
    </AssetManagementAccess>
  );
}