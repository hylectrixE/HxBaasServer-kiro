/**
 * Asset details component for viewing asset properties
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
  Divider,
} from '@mui/material';
import {
  Edit as EditIcon,
  Close as CloseIcon,
  AccountTree as AssetIcon,
  AccessTime as TimeIcon,
  Label as LabelIcon,
  Description as DescriptionIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Apartment as TenantIcon,
} from '@mui/icons-material';
import { LoadingSpinner } from '../shared';
import { assetService } from '../../services/instances';
import type { Asset, AssetProfile } from '../../types';

export interface AssetDetailsProps {
  open: boolean;
  asset: Asset | null;
  onClose: () => void;
  onEdit?: (asset: Asset) => void;
}

export function AssetDetails({ open, asset, onClose, onEdit }: AssetDetailsProps) {
  const [assetProfile, setAssetProfile] = useState<AssetProfile | null>(null);
  const [assetAttributes, setAssetAttributes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load asset profile and attributes when asset changes
  useEffect(() => {
    const loadAssetDetails = async () => {
      if (!asset) return;

      try {
        setLoading(true);
        setError(null);
        
        // Load asset profile if available
        if (asset.assetProfileId) {
          try {
            const profile = await assetService.getAssetProfileInfo(asset.assetProfileId.id);
            setAssetProfile(profile);
          } catch (err) {
            console.warn('Failed to load asset profile:', err);
          }
        }

        // Load asset attributes
        try {
          const attributes = await assetService.getAssetAttributes(asset.id.id, 'SERVER_SCOPE');
          setAssetAttributes(attributes || []);
        } catch (err) {
          console.warn('Failed to load asset attributes:', err);
          setAssetAttributes([]);
        }
      } catch (err) {
        console.error('Failed to load asset details:', err);
        setError('Failed to load asset details');
      } finally {
        setLoading(false);
      }
    };

    if (open && asset) {
      loadAssetDetails();
    }
  }, [open, asset]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleEdit = () => {
    if (asset && onEdit) {
      onEdit(asset);
    }
  };

  if (!asset) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="asset-details-title"
    >
      <DialogTitle
        id="asset-details-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AssetIcon color="primary" />
          <Typography variant="h6" component="span">
            Asset Details
          </Typography>
        </Box>
        <Box>
          {onEdit && (
            <Tooltip title="Edit Asset">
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

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <LoadingSpinner message="Loading asset details..." />
            </Box>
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
                        {asset.name}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <BusinessIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Type
                        </Typography>
                      </Box>
                      <Chip 
                        label={asset.type} 
                        size="small" 
                        variant="outlined"
                        icon={<BusinessIcon />}
                      />
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {asset.label && (
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <LabelIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            Label
                          </Typography>
                        </Box>
                        <Typography variant="body1">
                          {asset.label}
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
                        {formatDate(asset.createdTime)}
                      </Typography>
                    </Box>
                  </Box>
                  
                  {asset.additionalInfo?.description && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <DescriptionIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Description
                        </Typography>
                      </Box>
                      <Typography variant="body1">
                        {asset.additionalInfo.description}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* System Information */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <AssetIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Asset ID
                        </Typography>
                      </Box>
                      <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                        {asset.id.id}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: '1 1 300px' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <TenantIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          Tenant ID
                        </Typography>
                      </Box>
                      <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                        {asset.tenantId.id}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {asset.customerId && (
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <PersonIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            Customer ID
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {asset.customerId.id}
                        </Typography>
                      </Box>
                    )}
                    {asset.assetProfileId && (
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <BusinessIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            Asset Profile ID
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontFamily="monospace" fontSize="0.875rem">
                          {asset.assetProfileId.id}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Asset Profile Information */}
            {assetProfile && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Asset Profile
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Typography variant="body2" color="text.secondary">
                          Profile Name
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {assetProfile.name}
                        </Typography>
                      </Box>
                      {assetProfile.description && (
                        <Box sx={{ flex: '1 1 300px' }}>
                          <Typography variant="body2" color="text.secondary">
                            Description
                          </Typography>
                          <Typography variant="body1">
                            {assetProfile.description}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Asset Attributes */}
            {assetAttributes.length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Attributes
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {assetAttributes.map((attr, index) => (
                      <Box key={index}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" fontWeight="medium">
                            {attr.key}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {typeof attr.value === 'object' ? JSON.stringify(attr.value) : String(attr.value)}
                          </Typography>
                        </Box>
                        {index < assetAttributes.length - 1 && <Divider sx={{ my: 1 }} />}
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Additional Information */}
            {asset.additionalInfo && Object.keys(asset.additionalInfo).length > 0 && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Additional Information
                  </Typography>
                  <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {JSON.stringify(asset.additionalInfo, null, 2)}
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
        {onEdit && (
          <Button onClick={handleEdit} variant="contained" startIcon={<EditIcon />}>
            Edit Asset
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}