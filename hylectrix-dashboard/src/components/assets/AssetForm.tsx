/**
 * Asset form component for creating and editing assets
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
import { assetService } from '../../services/instances';
import type { Asset } from '../../types';

export interface AssetFormProps {
  open: boolean;
  asset?: Asset | null;
  onClose: () => void;
  onSave: (asset: Asset) => void;
}

interface AssetFormData {
  name: string;
  type: string;
  label: string;
  description: string;
}

export function AssetForm({ open, asset, onClose, onSave }: AssetFormProps) {
  const [formData, setFormData] = useState<AssetFormData>({
    name: '',
    type: '',
    label: '',
    description: '',
  });
  const [assetTypes, setAssetTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(asset);

  // Load asset types on component mount
  useEffect(() => {
    const loadAssetTypes = async () => {
      try {
        setLoading(true);
        setError(null);
        const types = await assetService.getAssetTypes();
        
        // Ensure we have an array of strings
        const validTypes = types.filter(type => typeof type === 'string' && type.trim().length > 0);
        
        if (validTypes.length === 0) {
          console.warn('No valid asset types received, using defaults');
          setAssetTypes(['Building', 'Vehicle', 'Equipment', 'Infrastructure']);
        } else {
          setAssetTypes(validTypes);
        }
      } catch (err) {
        console.error('Failed to load asset types:', err);
        setError('Failed to load asset types. Using default types.');
        // Set default asset types as fallback
        setAssetTypes(['Building', 'Vehicle', 'Equipment', 'Infrastructure']);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      loadAssetTypes();
    }
  }, [open]);

  // Initialize form data when asset changes
  useEffect(() => {
    if (asset) {
      setFormData({
        name: asset.name || '',
        type: asset.type || '',
        label: asset.label || '',
        description: asset.additionalInfo?.description || '',
      });
    } else {
      setFormData({
        name: '',
        type: '',
        label: '',
        description: '',
      });
    }
    setError(null);
  }, [asset, open]);

  const handleInputChange = (field: keyof AssetFormData) => (
    event: React.ChangeEvent<HTMLInputElement> | { target: { value: unknown } }
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value as string,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError('Asset name is required');
      return false;
    }
    if (!formData.type.trim()) {
      setError('Asset type is required');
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

      // For new assets, create a minimal payload
      const assetData: any = {
        name: formData.name.trim(),
        type: formData.type,
      };

      // Add optional fields only if they have values
      if (formData.label.trim()) {
        assetData.label = formData.label.trim();
      }

      if (formData.description.trim()) {
        assetData.additionalInfo = {
          description: formData.description.trim(),
        };
      }

      // For editing existing assets, include the existing asset data
      if (asset) {
        assetData.id = asset.id;
        assetData.createdTime = asset.createdTime;
        assetData.tenantId = asset.tenantId;
        assetData.customerId = asset.customerId;
        // Merge additional info
        assetData.additionalInfo = {
          ...(asset.additionalInfo || {}),
          ...(assetData.additionalInfo || {}),
        };
      }

      console.log('Saving asset with data:', assetData);
      const savedAsset = await assetService.saveAsset(assetData);
      console.log('Asset saved successfully:', savedAsset);
      onSave(savedAsset);
    } catch (err) {
      console.error('Detailed error saving asset:', err);
      let errorMessage = 'Failed to save asset';
      
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err && typeof err === 'object' && 'message' in err) {
        errorMessage = String(err.message);
      }
      
      setError(errorMessage);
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
      aria-labelledby="asset-form-title"
    >
      <DialogTitle id="asset-form-title">
        {isEditing ? 'Edit Asset' : 'Create New Asset'}
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <LoadingSpinner message="Loading asset types..." />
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
                    label="Asset Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    required
                    disabled={saving}
                    helperText="Enter a unique name for the asset"
                  />
                </Box>

                <Box sx={{ flex: '1 1 300px', minWidth: '200px' }}>
                  <FormControl fullWidth required disabled={saving}>
                    <InputLabel>Asset Type</InputLabel>
                    <Select
                      value={formData.type}
                      onChange={handleInputChange('type')}
                      label="Asset Type"
                    >
                      {assetTypes.map((type, index) => {
                        // Ensure we're working with strings
                        const typeString = typeof type === 'string' ? type : String(type);
                        return (
                          <MenuItem key={`${typeString}-${index}`} value={typeString}>
                            {typeString}
                          </MenuItem>
                        );
                      })}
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
                helperText="Optional display label for the asset"
              />

              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={handleInputChange('description')}
                multiline
                rows={3}
                disabled={saving}
                helperText="Optional description of the asset"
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
          disabled={loading || saving}
        >
          {saving ? 'Saving...' : isEditing ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}