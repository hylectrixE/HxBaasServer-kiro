/**
 * Main application layout component with responsive design
 */

import { useState } from 'react';
import {
  Box,
  Drawer,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useSidebar } from '../hooks/useSidebar';

const DRAWER_WIDTH = 280;

export function AppLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebar = useSidebar();

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      sidebar.toggle();
    }
  };

  const handleDrawerClose = () => {
    setMobileOpen(false);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* Header */}
      <Header
        onMenuClick={handleDrawerToggle}
        drawerWidth={DRAWER_WIDTH}
        sidebarOpen={sidebar.isOpen}
      />

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerClose}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
            },
          }}
        >
          <Sidebar onItemClick={handleDrawerClose} />
        </Drawer>
      )}

      {/* Desktop drawer */}
      {!isMobile && sidebar.isOpen && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              position: 'relative',
            },
          }}
          open
        >
          <Sidebar />
        </Drawer>
      )}

      {/* Main content */}
      <Box
        component="main"
        className="main-content"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0, // Important for flex child
          mt: 8, // Account for header height
          height: 'calc(100vh - 64px)',
          backgroundColor: theme.palette.background.default,
          overflow: 'auto', // Enable scrolling for the main content area
        }}
      >
        <Box className="page-content" sx={{ flex: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}