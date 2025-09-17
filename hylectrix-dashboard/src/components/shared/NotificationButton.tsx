/**
 * Inline notification button component for header
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  Button,
  CircularProgress,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
  Clear as ClearAllIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useNotifications } from './NotificationToast';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../contexts/AuthContext';

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: Date;
  read: boolean;
  persistent?: boolean;
}

export function NotificationButton() {
  const { notifyInfo, notifyError } = useNotifications();
  const { state } = useAuth();
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Track if notifications are available
  const [notificationsAvailable, setNotificationsAvailable] = useState(true);

  // Fetch notifications from ThingsBoard API
  const fetchNotifications = useCallback(async () => {
    if (!state.isAuthenticated || !notificationsAvailable) return;

    try {
      setIsLoading(true);
      const result = await notificationService.getNotifications({
        pageSize: 50,
        sortProperty: 'createdTime',
        sortOrder: 'DESC',
      });

      // Check if notifications feature is available
      if (result.error) {
        console.warn('Notifications not available:', result.error);
        setNotificationsAvailable(false);
        return;
      }

      setNotifications(result.data);
      
      // Get unread count
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      // Don't show error toast for notification failures to avoid spam
      setNotificationsAvailable(false);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [state.isAuthenticated, notificationsAvailable]);

  // Initial load and periodic refresh
  useEffect(() => {
    if (state.isAuthenticated && notificationsAvailable) {
      fetchNotifications();
      
      // Set up periodic refresh every 30 seconds, but only if notifications are available
      const interval = setInterval(() => {
        if (notificationsAvailable) {
          fetchNotifications();
        }
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [state.isAuthenticated, notificationsAvailable, fetchNotifications]);

  const getNotificationIcon = (type: SystemNotification['type']) => {
    switch (type) {
      case 'info':
        return <InfoIcon color="info" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'success':
        return <SuccessIcon color="success" />;
      default:
        return <InfoIcon />;
    }
  };

  const getNotificationColor = (type: SystemNotification['type']) => {
    switch (type) {
      case 'info':
        return 'info';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      case 'success':
        return 'success';
      default:
        return 'default';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === notificationId
            ? { ...notification, read: true }
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
      setUnreadCount(0);
      notifyInfo('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      notifyError('Failed to mark all notifications as read');
    }
  };

  const handleClearAll = () => {
    // For now, just clear non-persistent notifications locally
    setNotifications(prev => prev.filter(n => n.persistent));
    setUnreadCount(0);
    notifyInfo('Non-persistent notifications cleared');
  };

  const handleRemoveNotification = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId);
      
      setNotifications(prev => {
        const notification = prev.find(n => n.id === notificationId);
        if (notification && !notification.read) {
          setUnreadCount(count => Math.max(0, count - 1));
        }
        return prev.filter(n => n.id !== notificationId);
      });
    } catch (error) {
      console.error('Failed to delete notification:', error);
      notifyError('Failed to delete notification');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications();
  };

  // Don't render if user is not authenticated or notifications are not available
  if (!state.isAuthenticated || !notificationsAvailable) {
    return null;
  }

  return (
    <>
      {/* Notification Bell Icon Button */}
      <IconButton
        onClick={() => setIsOpen(true)}
        sx={{ 
          mr: 1,
          color: 'text.primary',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        <Badge 
          badgeContent={unreadCount > 0 ? unreadCount : null} 
          color="error" 
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.75rem',
              minWidth: '18px',
              height: '18px',
            },
          }}
        >
          {unreadCount > 0 ? (
            <NotificationsActiveIcon 
              sx={{ 
                color: 'primary.main',
                fontSize: '1.5rem',
              }} 
            />
          ) : (
            <NotificationsIcon 
              sx={{ 
                color: 'text.primary',
                fontSize: '1.5rem',
              }} 
            />
          )}
        </Badge>
      </IconButton>

      {/* Notification Drawer */}
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        slotProps={{
          paper: {
            sx: { width: 400, maxWidth: '90vw' },
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">
              Notifications
              {unreadCount > 0 && (
                <Chip
                  label={unreadCount}
                  size="small"
                  color="error"
                  sx={{ ml: 1 }}
                />
              )}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton 
                onClick={handleRefresh} 
                size="small"
                disabled={isRefreshing}
              >
                {isRefreshing ? (
                  <CircularProgress size={20} />
                ) : (
                  <RefreshIcon />
                )}
              </IconButton>
              <IconButton onClick={() => setIsOpen(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {notifications.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Button
                size="small"
                variant="outlined"
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
              >
                Mark All Read
              </Button>
              <Button
                size="small"
                variant="outlined"
                onClick={handleClearAll}
                startIcon={<ClearAllIcon />}
              >
                Clear All
              </Button>
            </Box>
          )}

          <Divider />

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <NotificationsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                No notifications
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You're all caught up!
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {notifications.map((notification, index) => (
                <Box key={notification.id}>
                  <ListItem
                    sx={{
                      bgcolor: notification.read ? 'transparent' : 'action.hover',
                      borderRadius: 1,
                      mb: 1,
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: 'action.selected',
                      },
                    }}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    <ListItemIcon>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: notification.read ? 'normal' : 'bold',
                              flex: 1,
                            }}
                          >
                            {notification.title}
                          </Typography>
                          <Chip
                            label={notification.type}
                            size="small"
                            color={getNotificationColor(notification.type) as any}
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatTimestamp(notification.timestamp)}
                          </Typography>
                        </Box>
                      }
                    />
                    {!notification.persistent && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveNotification(notification.id);
                        }}
                        sx={{ ml: 1 }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}
                  </ListItem>
                  {index < notifications.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          )}
        </Box>
      </Drawer>
    </>
  );
}