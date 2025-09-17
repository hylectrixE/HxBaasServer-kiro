/**
 * Dashboard management component that combines selection and embedding functionality
 */

import React, { useState, useCallback, memo } from 'react';
import {
  Box,
  Typography,
  Button,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { DashboardSelector } from './DashboardSelector';
import { DashboardEmbed } from './DashboardEmbed';
import type { DashboardInfo } from '../../types/thingsboard';

interface DashboardManagerProps {
  initialDashboardId?: string;
  height?: string | number;
  showSelector?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index, ...other }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      style={{ width: '100%', height: '100%' }}
      {...other}
    >
      {value === index && <Box sx={{ width: '100%', height: '100%' }}>{children}</Box>}
    </div>
  );
}

export const DashboardManager = memo(function DashboardManager({
  initialDashboardId,
  height = '600px',
  showSelector = true,
  autoRefresh = true,
  refreshInterval = 300000,
}: DashboardManagerProps) {
  const [selectedDashboard, setSelectedDashboard] = useState<{
    id: string;
    info: DashboardInfo;
  } | null>(
    initialDashboardId 
      ? { id: initialDashboardId, info: {} as DashboardInfo }
      : null
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [embedKey, setEmbedKey] = useState(0); // Force re-render of embed component

  // Handle dashboard selection
  const handleDashboardSelect = useCallback((dashboardId: string, dashboardInfo: DashboardInfo) => {
    setSelectedDashboard({
      id: dashboardId,
      info: dashboardInfo,
    });
    setEmbedError(null);
    setEmbedKey(prev => prev + 1); // Force re-render
    
    // Switch to embed tab if selector is shown
    if (showSelector) {
      setCurrentTab(1);
    }
  }, [showSelector]);

  // Handle embed error
  const handleEmbedError = useCallback((error: string) => {
    setEmbedError(error);
  }, []);

  // Handle embed load success
  const handleEmbedLoad = useCallback(() => {
    setEmbedError(null);
  }, []);

  // Handle tab change
  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setEmbedKey(prev => prev + 1);
    setEmbedError(null);
  }, []);

  // Handle clear selection
  const handleClearSelection = useCallback(() => {
    setSelectedDashboard(null);
    setEmbedError(null);
    setCurrentTab(0);
  }, []);

  // Render dashboard header
  const renderDashboardHeader = () => {
    if (!selectedDashboard) return null;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <DashboardIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" component="h2">
            {selectedDashboard.info.title || `Dashboard ${selectedDashboard.id}`}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Refresh Dashboard">
            <IconButton onClick={handleRefresh} size="small">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Dashboard Settings">
            <IconButton onClick={() => setIsSettingsOpen(true)} size="small">
              <SettingsIcon />
            </IconButton>
          </Tooltip>
          
          {showSelector && (
            <Tooltip title="Clear Selection">
              <IconButton onClick={handleClearSelection} size="small">
                <CloseIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    );
  };

  // Render settings dialog
  const renderSettingsDialog = () => (
    <Dialog
      open={isSettingsOpen}
      onClose={() => setIsSettingsOpen(false)}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        Dashboard Settings
        <IconButton
          onClick={() => setIsSettingsOpen(false)}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent>
        {selectedDashboard && (
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Dashboard Information
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>ID:</strong> {selectedDashboard.id}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Title:</strong> {selectedDashboard.info.title}
              </Typography>
              {selectedDashboard.info.description && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Description:</strong> {selectedDashboard.info.description}
                </Typography>
              )}
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle1" gutterBottom>
              Embed Settings
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>Auto Refresh:</strong> {autoRefresh ? 'Enabled' : 'Disabled'}
              </Typography>
              {autoRefresh && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Refresh Interval:</strong> {Math.floor(refreshInterval / 60000)} minutes
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={() => setIsSettingsOpen(false)}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );

  // Single dashboard view (no selector)
  if (!showSelector) {
    return (
      <Box sx={{ 
        height, 
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'background.paper',
      }}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          {renderDashboardHeader()}
          
          {embedError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {embedError}
            </Alert>
          )}
        </Box>
        
        <Box sx={{ flex: 1, minHeight: 0 }}>
          {selectedDashboard ? (
            <DashboardEmbed
              key={embedKey}
              dashboardId={selectedDashboard.id}
              height="100%"
              width="100%"
              autoRefresh={autoRefresh}
              refreshInterval={refreshInterval}
              onError={handleEmbedError}
              onLoad={handleEmbedLoad}
            />
          ) : (
            <Box sx={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              textAlign: 'center',
            }}>
              <Box>
                <DashboardIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No Dashboard Selected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Please provide a dashboard ID to display
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
        
        {renderSettingsDialog()}
      </Box>
    );
  }

  // Tabbed view with selector
  return (
    <Box sx={{ 
      height, 
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'background.paper',
    }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={currentTab} onChange={handleTabChange}>
          <Tab label="Select Dashboard" />
          <Tab 
            label={selectedDashboard ? selectedDashboard.info.title || 'Dashboard' : 'Dashboard'} 
            disabled={!selectedDashboard}
          />
        </Tabs>
      </Box>
      
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <TabPanel value={currentTab} index={0}>
          <DashboardSelector
            onDashboardSelect={handleDashboardSelect}
            selectedDashboardId={selectedDashboard?.id}
            maxHeight="100%"
          />
        </TabPanel>
        
        <TabPanel value={currentTab} index={1}>
          <Box sx={{ 
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              {renderDashboardHeader()}
              
              {embedError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {embedError}
                </Alert>
              )}
            </Box>
            
            <Box sx={{ flex: 1, minHeight: 0 }}>
              {selectedDashboard ? (
                <DashboardEmbed
                  key={embedKey}
                  dashboardId={selectedDashboard.id}
                  height="100%"
                  width="100%"
                  autoRefresh={autoRefresh}
                  refreshInterval={refreshInterval}
                  onError={handleEmbedError}
                  onLoad={handleEmbedLoad}
                />
              ) : (
                <Box sx={{ 
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  textAlign: 'center',
                }}>
                  <Box>
                    <DashboardIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary">
                      No Dashboard Selected
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Please select a dashboard from the previous tab
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </TabPanel>
      </Box>
      
      {renderSettingsDialog()}
    </Box>
  );
});