/**
 * Sidebar navigation component with role-based menu items
 */
import {
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Devices as DevicesIcon,
  Warning as AlarmIcon,
  AccountTree as AssetIcon,
  Person as ProfileIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserAuthority } from '../types/auth';
import type { Permission } from '../utils/roleUtils';
import { Permissions } from '../utils/roleUtils';
import { useRoles } from '../hooks/useRoles';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactElement;
  path: string;
  authorities?: UserAuthority[];
  permissions?: Permission[];
  requireAllAuthorities?: boolean;
  requireAllPermissions?: boolean;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon />,
    path: '/dashboard',
    permissions: [Permissions.DASHBOARD_READ],
  },
  {
    id: 'devices',
    label: 'Devices',
    icon: <DevicesIcon />,
    path: '/devices',
    permissions: [Permissions.DEVICE_READ],
  },
  {
    id: 'assets',
    label: 'Assets',
    icon: <AssetIcon />,
    path: '/assets',
    permissions: [Permissions.ASSET_READ],
  },
  {
    id: 'alarms',
    label: 'Alarms',
    icon: <AlarmIcon />,
    path: '/alarms',
    permissions: [Permissions.ALARM_READ],
  },
];

const userMenuItems: NavigationItem[] = [
  {
    id: 'profile',
    label: 'Profile',
    icon: <ProfileIcon />,
    path: '/profile',
    // All authenticated users can access profile
    authorities: [UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN, UserAuthority.CUSTOMER_USER],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <SettingsIcon />,
    path: '/settings',
    permissions: [Permissions.SYSTEM_SETTINGS, Permissions.TENANT_SETTINGS],
  },
];

interface SidebarProps {
  onItemClick?: () => void;
}

export function Sidebar({ onItemClick }: SidebarProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useAuth();
  const { hasAnyPermission, hasAnyAuthority } = useRoles();

  const handleNavigation = (path: string) => {
    navigate(path);
    onItemClick?.();
  };

  const isItemVisible = (item: NavigationItem): boolean => {
    if (!state.user) return false;
    
    // Check permissions if specified
    if (item.permissions && item.permissions.length > 0) {
      const hasPermission = item.requireAllPermissions
        ? item.permissions.every(permission => hasAnyPermission([permission]))
        : hasAnyPermission(item.permissions);
      
      if (!hasPermission) return false;
    }
    
    // Check authorities if specified
    if (item.authorities && item.authorities.length > 0) {
      const hasAuthority = item.requireAllAuthorities
        ? item.authorities.every(authority => hasAnyAuthority([authority]))
        : hasAnyAuthority(item.authorities);
      
      if (!hasAuthority) return false;
    }
    
    // If neither permissions nor authorities are specified, show to all authenticated users
    if (!item.permissions && !item.authorities) {
      return true;
    }
    
    return true;
  };

  const isItemActive = (path: string): boolean => {
    return location.pathname === path;
  };

  const renderNavigationItems = (items: NavigationItem[]) => {
    return items
      .filter(isItemVisible)
      .map((item) => (
        <ListItem key={item.id} disablePadding>
          <ListItemButton
            selected={isItemActive(item.path)}
            onClick={() => handleNavigation(item.path)}
            sx={{
              '&.Mui-selected': {
                backgroundColor: theme.palette.primary.main + '20',
                borderRight: `3px solid ${theme.palette.primary.main}`,
                '& .MuiListItemIcon-root': {
                  color: theme.palette.primary.main,
                },
                '& .MuiListItemText-primary': {
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                },
              },
              '&:hover': {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: isItemActive(item.path) 
                  ? theme.palette.primary.main 
                  : theme.palette.text.secondary,
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.label}
              sx={{
                '& .MuiListItemText-primary': {
                  fontSize: '0.875rem',
                  fontWeight: isItemActive(item.path) ? 600 : 400,
                },
              }}
            />
          </ListItemButton>
        </ListItem>
      ));
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo/Brand area */}
      <Toolbar
        sx={{
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
        }}
      >
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
          Hylectrix Energy
        </Typography>
      </Toolbar>

      <Divider />

      {/* Main navigation */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <List sx={{ pt: 1 }}>
          {renderNavigationItems(navigationItems)}
        </List>

        <Divider sx={{ my: 2 }} />

        {/* User menu section */}
        <Box sx={{ px: 2, pb: 1 }}>
          <Typography
            variant="overline"
            sx={{
              color: theme.palette.text.secondary,
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.5px',
            }}
          >
            Account
          </Typography>
        </Box>
        <List>
          {renderNavigationItems(userMenuItems)}
        </List>
      </Box>

      {/* User info at bottom */}
      {state.user && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {state.user.firstName} {state.user.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {state.user.authority.replace('_', ' ').toLowerCase()}
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );
}