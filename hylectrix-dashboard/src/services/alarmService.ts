/**
 * Alarm service for ThingsBoard alarm monitoring and management operations
 */

import { BaseApiService } from './apiService';
import type { PageLink, PageData } from './apiService';
import { HttpClient } from './httpClient';
import type {
  AlarmInfo,
  AlarmQuery,
  AlarmSeverity,
  AlarmStatus,
  AlarmService as IAlarmService,
  EntityId,
} from '../types/thingsboard';

/**
 * Alarm service implementation
 */
export class AlarmService extends BaseApiService implements IAlarmService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get alarms with query parameters
   */
  async getAlarms(query: AlarmQuery): Promise<PageData<AlarmInfo>> {
    const params: Record<string, string> = {
      ...this.buildPageParams(query.pageLink),
    };

    // Add fetchOriginator to get originator names
    params.fetchOriginator = 'true';

    if (query.entityId) {
      // For entity-specific alarms, use the entity endpoint
      return this.get<PageData<AlarmInfo>>(`/alarm/${query.entityId.entityType}/${query.entityId.id}`, { params });
    }

    // For general alarms, use the main alarms endpoint
    if (query.typeList && query.typeList.length > 0) {
      params.textSearch = query.typeList.join(',');
    }

    if (query.statusList && query.statusList.length > 0) {
      // Use the first status as searchStatus parameter
      params.searchStatus = query.statusList[0];
    }

    if (query.severityList && query.severityList.length > 0) {
      // Add severity to text search
      const severitySearch = query.severityList.join(',');
      params.textSearch = params.textSearch ? `${params.textSearch},${severitySearch}` : severitySearch;
    }

    if (query.assigneeId) {
      params.assigneeId = query.assigneeId.id;
    }

    return this.get<PageData<AlarmInfo>>('/alarms', { params });
  }

  /**
   * Get alarms with pagination (role-aware)
   */
  async getAlarmsRoleAware(pageLink: PageLink, user?: any): Promise<PageData<AlarmInfo>> {
    // Use the correct /api/alarms endpoint which handles role-based access automatically
    const params: Record<string, string> = {
      ...this.buildPageParams(pageLink),
    };

    // Add fetchOriginator to get originator names
    params.fetchOriginator = 'true';

    return this.get<PageData<AlarmInfo>>('/alarms', { params });
  }

  /**
   * Get alarm by ID
   */
  async getAlarm(alarmId: string): Promise<AlarmInfo> {
    return this.get<AlarmInfo>(`/alarm/${alarmId}`);
  }

  /**
   * Acknowledge alarm
   */
  async acknowledgeAlarm(alarmId: string): Promise<void> {
    return this.post<void>(`/alarm/${alarmId}/ack`);
  }

  /**
   * Clear alarm
   */
  async clearAlarm(alarmId: string): Promise<void> {
    return this.post<void>(`/alarm/${alarmId}/clear`);
  }

  /**
   * Delete alarm
   */
  async deleteAlarm(alarmId: string): Promise<void> {
    return this.delete<void>(`/alarm/${alarmId}`);
  }

  /**
   * Get all alarm types
   */
  async getAlarmTypes(): Promise<string[]> {
    const params = {
      page: '0',
      pageSize: '1000', // Get a large number to get all types
    };
    const response = await this.get<PageData<string>>('/alarm/types', { params });
    return response.data || [];
  }

  /**
   * Get highest alarm severity for entity
   */
  async getHighestAlarmSeverity(entityId: string, entityType: string): Promise<AlarmSeverity | null> {
    const params = { entityId, entityType };
    const response = await this.get<{ severity?: AlarmSeverity }>('/alarm/highestSeverity', { params });
    return response.severity || null;
  }

  /**
   * Get alarms by entity ID
   */
  async getAlarmsByEntityId(
    entityType: string,
    entityId: string,
    pageLink: PageLink,
    searchStatus?: AlarmStatus,
    status?: AlarmStatus
  ): Promise<PageData<AlarmInfo>> {
    const params: Record<string, string> = {
      ...this.buildPageParams(pageLink),
    };

    if (searchStatus) {
      params.searchStatus = searchStatus;
    }

    if (status) {
      params.status = status;
    }

    return this.get<PageData<AlarmInfo>>(`/alarm/${entityType}/${entityId}`, { params });
  }

  /**
   * Get customer alarms
   */
  async getCustomerAlarms(customerId: string, pageLink: PageLink): Promise<PageData<AlarmInfo>> {
    return this.getPage<AlarmInfo>(`/customer/${customerId}/alarms`, pageLink);
  }

  /**
   * Assign alarm to user
   */
  async assignAlarm(alarmId: string, assigneeId: string): Promise<AlarmInfo> {
    return this.post<AlarmInfo>(`/alarm/${alarmId}/assign/${assigneeId}`);
  }

  /**
   * Unassign alarm
   */
  async unassignAlarm(alarmId: string): Promise<AlarmInfo> {
    return this.delete<AlarmInfo>(`/alarm/${alarmId}/assign`);
  }

  /**
   * Get alarm info by entity ID
   */
  async getAlarmInfo(
    entityType: string,
    entityId: string,
    searchStatus?: AlarmStatus,
    status?: AlarmStatus
  ): Promise<AlarmInfo[]> {
    const params: Record<string, string> = {};

    if (searchStatus) {
      params.searchStatus = searchStatus;
    }

    if (status) {
      params.status = status;
    }

    return this.get<AlarmInfo[]>(`/alarm/${entityType}/${entityId}/info`, { params });
  }

  /**
   * Create or update alarm
   */
  async saveAlarm(alarm: Partial<AlarmInfo>): Promise<AlarmInfo> {
    return this.post<AlarmInfo>('/alarm', alarm);
  }

  /**
   * Get alarms count by severity
   */
  async getAlarmsCountBySeverity(
    entityType?: string,
    entityId?: string,
    assigneeId?: string
  ): Promise<Record<AlarmSeverity, number>> {
    const params: Record<string, string> = {};

    if (entityType && entityId) {
      params.entityType = entityType;
      params.entityId = entityId;
    }

    if (assigneeId) {
      params.assigneeId = assigneeId;
    }

    return this.get<Record<AlarmSeverity, number>>('/alarm/count', { params });
  }

  /**
   * Get alarms count by status
   */
  async getAlarmsCountByStatus(
    entityType?: string,
    entityId?: string,
    assigneeId?: string
  ): Promise<Record<AlarmStatus, number>> {
    const params: Record<string, string> = {};

    if (entityType && entityId) {
      params.entityType = entityType;
      params.entityId = entityId;
    }

    if (assigneeId) {
      params.assigneeId = assigneeId;
    }

    return this.get<Record<AlarmStatus, number>>('/alarm/status/count', { params });
  }

  /**
   * Bulk acknowledge alarms
   */
  async bulkAcknowledgeAlarms(alarmIds: string[]): Promise<void> {
    return this.post<void>('/alarm/ack', { alarmIds });
  }

  /**
   * Bulk clear alarms
   */
  async bulkClearAlarms(alarmIds: string[]): Promise<void> {
    return this.post<void>('/alarm/clear', { alarmIds });
  }

  /**
   * Bulk delete alarms
   */
  async bulkDeleteAlarms(alarmIds: string[]): Promise<void> {
    return this.post<void>('/alarm/delete', { alarmIds });
  }

  /**
   * Subscribe to alarm updates (WebSocket)
   * Note: This would typically use WebSocket connection
   */
  subscribeToAlarmUpdates(
    entityId: EntityId,
    callback: (alarm: AlarmInfo) => void
  ): () => void {
    // This is a placeholder for WebSocket subscription
    // In a real implementation, this would establish a WebSocket connection
    console.log('Subscribing to alarm updates for entity:', entityId);
    
    // Store callback for future use when WebSocket is implemented
    let storedCallback: ((alarm: AlarmInfo) => void) | null = callback;
    
    // Return unsubscribe function
    return () => {
      console.log('Unsubscribing from alarm updates for entity:', entityId);
      // Clear stored callback reference
      if (storedCallback) {
        // Callback cleanup would go here
        storedCallback = null;
      }
    };
  }
}

// Factory function for creating alarm service instance
export const createAlarmService = (httpClient: HttpClient): AlarmService => {
  return new AlarmService(httpClient);
};