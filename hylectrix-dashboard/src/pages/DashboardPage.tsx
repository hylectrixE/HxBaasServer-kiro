/**
 * Main dashboard page component with embedded dashboard functionality
 */

import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { DashboardManager } from '../components/dashboards';
import { RoleBasedErrorBoundary } from '../components/shared';
import { useRoles } from '../hooks/useRoles';
import { Permissions } from '../utils/roleUtils';

function DashboardPage() {
  const [customDashboardId, setCustomDashboardId] = useState('');
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(null);
  const { hasPermission } = useRoles();

  // Handle custom dashboard ID input
  const handleCustomDashboardSubmit = () => {
    if (customDashboardId.trim()) {
      setSelectedCustomId(customDashboardId.trim());
      setIsCustomDialogOpen(false);
      setCustomDashboardId('');
    }
  };

  // Handle custom dashboard dialog close
  const handleCustomDialogClose = () => {
    setIsCustomDialogOpen(false);
    setCustomDashboardId('');
  };

  return (
    <RoleBasedErrorBoundary>
      <Box sx={{ 
        height: '100%',
        width: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Dashboard Manager - Full Screen */}
        <Box sx={{ 
          flex: 1,
          width: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}>
          {selectedCustomId ? (
            <DashboardManager
              key={selectedCustomId}
              initialDashboardId={selectedCustomId}
              height="100%"
              showSelector={false}
              autoRefresh={true}
              refreshInterval={300000} // 5 minutes
            />
          ) : (
            <DashboardManager
              height="100%"
              showSelector={true}
              autoRefresh={true}
              refreshInterval={300000} // 5 minutes
            />
          )}
        </Box>

        {/* Floating Custom Dashboard Button */}
        {hasPermission(Permissions.DASHBOARD_WRITE) && !selectedCustomId && (
          <Box sx={{ 
            position: 'absolute', 
            top: 16, 
            right: 16, 
            zIndex: 1000,
          }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setIsCustomDialogOpen(true)}
              sx={{ 
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                boxShadow: 2,
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
              }}
            >
              Open Custom Dashboard
            </Button>
          </Box>
        )}

      {/* Custom Dashboard ID Dialog */}
      <Dialog
        open={isCustomDialogOpen}
        onClose={handleCustomDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Open Custom Dashboard
        </DialogTitle>
        
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter the dashboard ID to embed a specific HylectrixE dashboard.
          </Typography>
          
          <TextField
            autoFocus
            fullWidth
            label="Dashboard ID"
            placeholder="e.g., 12345678-1234-1234-1234-123456789abc"
            value={customDashboardId}
            onChange={(e) => setCustomDashboardId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleCustomDashboardSubmit();
              }
            }}
          />
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCustomDialogClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleCustomDashboardSubmit}
            variant="contained"
            disabled={!customDashboardId.trim()}
          >
            Open Dashboard
          </Button>
        </DialogActions>
      </Dialog>

        {/* Clear Custom Dashboard - Floating Button */}
        {selectedCustomId && (
          <Box sx={{ 
            position: 'absolute', 
            bottom: 16, 
            right: 16, 
            zIndex: 1000,
          }}>
            <Button
              variant="contained"
              size="small"
              onClick={() => setSelectedCustomId(null)}
              sx={{ 
                backgroundColor: 'background.paper',
                color: 'text.primary',
                boxShadow: 2,
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              Back to Selector
            </Button>
          </Box>
        )}
      </Box>
    </RoleBasedErrorBoundary>
  );
}

export default DashboardPage;