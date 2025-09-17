/**
 * Real-time alarm notifications component
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  Box,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
} from '@mui/material';
import {
  Notifications as NotificationIcon,
  NotificationsActive as ActiveNotificationIcon,
  Close as CloseIcon,
  Clear as ClearAllIcon,
} from '@mui/icons-material';
import { AlarmSeverityBadge } from './AlarmSeverityBadge';
import { AlarmStatusBadge } from './AlarmStatusBadge';
import type { AlarmInfo, AlarmSeverity } from '../../types/thingsboard';

export interface AlarmNotification {
  id: string;
  alarm: AlarmInfo;
  timestamp: number;
  type: 'new' | 'updated' | 'cleared';
  read: boolean;
}

export interface AlarmNotificationsProps {
  maxNotifications?: number;
  autoHideDuration?: number;
  showSeverityFilter?: AlarmSeverity[];
  onNotificationClick?: (alarm: AlarmInfo) => void;
}

export function AlarmNotifications({
  maxNotifications = 50,
  autoHideDuration = 5000,
  showSeverityFilter,
  onNotificationClick,
}: AlarmNotificationsProps) {
  const [notifications, setNotifications] = useState<AlarmNotification[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeNotification, setActiveNotification] = useState<AlarmNotification | null>(null);

  // Add new notification
  const addNotification = useCallback((alarm: AlarmInfo, type: AlarmNotification['type']) => {
    // Filter by severity if specified
    if (showSeverityFilter && !showSeverityFilter.includes(alarm.severity)) {
      return;
    }

    const notification: AlarmNotification = {
      id: `${alarm.id.id}-${Date.now()}`,
      alarm,
      timestamp: Date.now(),
      type,
      read: false,
    };

    setNotifications(prev => {
      const updated = [notification, ...prev].slice(0, maxNotifications);
      return updated;
    });

    // Show active notification for critical alarms
    if (alarm.severity === 'CRITICAL' && type === 'new') {
      setActiveNotification(notification);
    }
  }, [showSeverityFilter, maxNotifications]);

  // Simulate real-time alarm updates (in a real app, this would use WebSocket)
  useEffect(() => {
    // This is a placeholder for WebSocket connection
    // In a real implementation, you would:
    // 1. Connect to ThingsBoard WebSocket
    // 2. Subscribe to alarm updates
    // 3. Call addNotification when new alarms arrive

    const simulateAlarmUpdates = () => {
      // This is just for demonstration
      console.log('Alarm notifications component mounted - ready for real-time updates');
    };

    simulateAlarmUpdates();

    // Cleanup function would unsubscribe from WebSocket
    return () => {
      console.log('Alarm notifications component unmounted - cleaning up subscriptions');
    };
  }, [addNotification]);

  // Handle notification menu
  const handleNotificationClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setAnchorEl(null);
  };

  // Mark notification as read
  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
    handleNotificationClose();
  };

  // Handle notification item click
  const handleNotificationItemClick = (notification: AlarmNotification) => {
    markAsRead(notification.id);
    if (onNotificationClick) {
      onNotificationClick(notification.alarm);
    }
    handleNotificationClose();
  };

  // Get unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Format notification message
  const getNotificationMessage = (notification: AlarmNotification) => {
    const { alarm, type } = notification;
    switch (type) {
      case 'new':
        return `New ${alarm.severity.toLowerCase()} alarm: ${alarm.type}`;
      case 'updated':
        return `Alarm updated: ${alarm.type}`;
      case 'cleared':
        return `Alarm cleared: ${alarm.type}`;
      default:
        return `Alarm notification: ${alarm.type}`;
    }
  };

  // Format time ago
  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <>
      {/* Notification Bell Icon */}
      <IconButton
        color="inherit"
        onClick={handleNotificationClick}
        sx={{ mr: 1 }}
      >
        <Badge badgeContent={unreadCount} color="error">
          {unreadCount > 0 ? <ActiveNotificationIcon /> : <NotificationIcon />}
        </Badge>
      </IconButton>

      {/* Notification Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleNotificationClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { width: 400, maxHeight: 500 }
        }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Alarm Notifications</Typography>
          <Box>
            {unreadCount > 0 && (
              <Button size="small" onClick={markAllAsRead} sx={{ mr: 1 }}>
                Mark all read
              </Button>
            )}
            <IconButton size="small" onClick={clearAllNotifications}>
              <ClearAllIcon />
            </IconButton>
          </Box>
        </Box>
        <Divider />

        {notifications.length === 0 ? (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              No notifications
            </Typography>
          </MenuItem>
        ) : (
          <List sx={{ p: 0, maxHeight: 400, overflow: 'auto' }}>
            {notifications.map((notification) => (
              <ListItem
                key={notification.id}
                component="div"
                onClick={() => handleNotificationItemClick(notification)}
                sx={{
                  cursor: 'pointer',
                  backgroundColor: notification.read ? 'transparent' : 'action.hover',
                  borderLeft: notification.read ? 'none' : '4px solid',
                  borderLeftColor: notification.read ? 'transparent' : 'primary.main',
                }}
              >
                <ListItemIcon>
                  <AlarmSeverityBadge 
                    severity={notification.alarm.severity} 
                    size="small" 
                    showIcon={false}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" noWrap>
                        {notification.alarm.originatorName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTimeAgo(notification.timestamp)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {getNotificationMessage(notification)}
                      </Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <AlarmStatusBadge 
                          status={notification.alarm.status} 
                          size="small" 
                          showIcon={false}
                        />
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Menu>

      {/* Active Notification Snackbar */}
      {activeNotification && (
        <Snackbar
          open={activeNotification !== null}
          autoHideDuration={autoHideDuration}
          onClose={() => setActiveNotification(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert
            severity="error"
            onClose={() => setActiveNotification(null)}
            action={
              <IconButton
                size="small"
                color="inherit"
                onClick={() => setActiveNotification(null)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            }
          >
            <AlertTitle>Critical Alarm</AlertTitle>
            <Typography variant="body2">
              {activeNotification.alarm.originatorName}: {activeNotification.alarm.type}
            </Typography>
          </Alert>
        </Snackbar>
      )}
    </>
  );
}

// Hook for using alarm notifications in other components
export function useAlarmNotifications() {
  const [notificationComponent, setNotificationComponent] = useState<React.ComponentType<AlarmNotificationsProps> | null>(null);

  useEffect(() => {
    setNotificationComponent(() => AlarmNotifications);
  }, []);

  return {
    AlarmNotifications: notificationComponent,
    // Add methods to trigger notifications programmatically
    triggerNotification: (alarm: AlarmInfo, type: 'new' | 'updated' | 'cleared') => {
      // This would be implemented to work with the notification system
      console.log('Triggering notification:', { alarm, type });
    },
  };
}