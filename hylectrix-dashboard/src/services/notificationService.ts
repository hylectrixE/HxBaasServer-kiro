/**
 * Notification service for ThingsBoard API integration
 */

import type { SystemNotification } from '../components/shared/NotificationButton';
import { tokenStorage } from '../utils/tokenStorage';

const getThingsBoardUrl = () => {
  const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return import.meta.env.VITE_THINGSBOARD_API_URL || `${protocol}://${host}`;
};
const API_BASE_URL = getThingsBoardUrl();

export interface ThingsBoardNotification {
  id: {
    id: string;
  };
  createdTime: number;
  type: string;
  subject: string;
  text: string;
  status: 'SENT' | 'READ';
  recipientId: {
    id: string;
  };
  deliveryMethod: string;
  additionalConfig?: {
    [key: string]: any;
  };
}

export interface NotificationRequest {
  pageSize?: number;
  page?: number;
  sortProperty?: string;
  sortOrder?: 'ASC' | 'DESC';
  unreadOnly?: boolean;
}

/**
 * Notification service class
 */
export class NotificationService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Get authentication headers
   */
  private getAuthHeaders(): HeadersInit {
    const token = tokenStorage.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Get notifications for current user
   */
  async getNotifications(request: NotificationRequest = {}): Promise<{
    data: SystemNotification[];
    totalElements: number;
    hasNext: boolean;
    error?: string;
  }> {
    try {
      const params = new URLSearchParams();
      
      // Required parameters according to API docs
      params.append('pageSize', (request.pageSize || 50).toString());
      params.append('page', (request.page || 0).toString());
      
      // Optional parameters
      if (request.sortProperty) params.append('sortProperty', request.sortProperty);
      if (request.sortOrder) params.append('sortOrder', request.sortOrder);
      if (request.unreadOnly) params.append('unreadOnly', 'true');
      
      // Add delivery method for web notifications
      params.append('deliveryMethod', 'WEB');

      const response = await fetch(
        `${this.baseUrl}/api/notifications?${params.toString()}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        // Handle specific error cases
        if (response.status === 500) {
          console.warn('Notifications endpoint returned 500 - feature may not be enabled');
          return {
            data: [],
            totalElements: 0,
            hasNext: false,
            error: 'Notifications feature not available',
          };
        }
        
        if (response.status === 404) {
          console.warn('Notifications endpoint not found - feature may not be available');
          return {
            data: [],
            totalElements: 0,
            hasNext: false,
            error: 'Notifications endpoint not found',
          };
        }
        
        if (response.status === 403) {
          console.warn('Access denied to notifications - insufficient permissions');
          return {
            data: [],
            totalElements: 0,
            hasNext: false,
            error: 'Access denied - insufficient permissions',
          };
        }
        
        throw new Error(`Failed to fetch notifications: ${response.status}`);
      }

      const result = await response.json();
      
      // Transform ThingsBoard notifications to our format
      const notifications: SystemNotification[] = (result.data || []).map(
        (notification: ThingsBoardNotification) => this.transformNotification(notification)
      );

      return {
        data: notifications,
        totalElements: result.totalElements || 0,
        hasNext: result.hasNext || false,
      };
    } catch (error) {
      console.error('Error fetching notifications:', error);
      
      // Return empty result on error with error message
      return {
        data: [],
        totalElements: 0,
        hasNext: false,
        error: error instanceof Error ? error.message : 'Failed to fetch notifications',
      };
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/notification/${notificationId}/read`,
        {
          method: 'PUT',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to mark notification as read: ${response.status}`);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    try {
      const params = new URLSearchParams();
      params.append('deliveryMethod', 'WEB');
      
      const response = await fetch(
        `${this.baseUrl}/api/notifications/read?${params.toString()}`,
        {
          method: 'PUT',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to mark all notifications as read: ${response.status}`);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/notification/${notificationId}`,
        {
          method: 'DELETE',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to delete notification: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<number> {
    try {
      const params = new URLSearchParams();
      params.append('deliveryMethod', 'WEB');
      
      const response = await fetch(
        `${this.baseUrl}/api/notifications/unread/count?${params.toString()}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        // Silently handle 500/404 errors for notification count
        if (response.status === 500 || response.status === 404) {
          console.warn('Notification count endpoint not available');
          return 0;
        }
        if (response.status === 403) {
          console.warn('Access denied to notification count - insufficient permissions');
          return 0;
        }
        throw new Error(`Failed to fetch unread count: ${response.status}`);
      }

      // API returns a simple integer, not an object
      const count = await response.json();
      return typeof count === 'number' ? count : 0;
    } catch (error) {
      // Silently return 0 on error to avoid console spam
      return 0;
    }
  }

  /**
   * Transform ThingsBoard notification to our format
   */
  private transformNotification(notification: ThingsBoardNotification): SystemNotification {
    const type = this.getNotificationType(notification.type);
    
    return {
      id: notification.id.id,
      title: notification.subject || 'Notification',
      message: notification.text || '',
      type,
      timestamp: new Date(notification.createdTime),
      read: notification.status === 'READ',
      persistent: this.isPersistentNotification(notification.type),
    };
  }

  /**
   * Map ThingsBoard notification type to our notification type
   */
  private getNotificationType(tbType: string): SystemNotification['type'] {
    const typeMap: Record<string, SystemNotification['type']> = {
      'ALARM': 'warning',
      'DEVICE_ACTIVITY': 'info',
      'ENTITY_ACTION': 'info',
      'VERSION_UPDATE': 'info',
      'RULE_ENGINE': 'warning',
      'STATS': 'success',
      'GENERAL': 'info',
      'ERROR': 'error',
    };

    return typeMap[tbType] || 'info';
  }

  /**
   * Determine if notification should be persistent
   */
  private isPersistentNotification(tbType: string): boolean {
    const persistentTypes = ['VERSION_UPDATE', 'GENERAL'];
    return persistentTypes.includes(tbType);
  }
}

// Export singleton instance
export const notificationService = new NotificationService();