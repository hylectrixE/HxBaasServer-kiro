/**
 * Telemetry service for ThingsBoard telemetry data operations
 */

import { BaseApiService } from './apiService';
import { HttpClient } from './httpClient';
import type {
  TelemetryData,
  AttributeData,
  TelemetryScope,
} from '../types/telemetry';

export interface TelemetryQuery {
  keys: string;
  startTs?: number;
  endTs?: number;
  interval?: number;
  limit?: number;
  agg?: 'NONE' | 'MIN' | 'MAX' | 'AVG' | 'SUM' | 'COUNT';
  orderBy?: 'ASC' | 'DESC';
  useStrictDataTypes?: boolean;
}

/**
 * Telemetry service implementation
 */
export class TelemetryService extends BaseApiService {
  constructor(httpClient: HttpClient) {
    super(httpClient, '/api');
  }

  /**
   * Get telemetry data for entity
   */
  async getTelemetry(
    entityType: string,
    entityId: string,
    query: TelemetryQuery
  ): Promise<TelemetryData> {
    const params = {
      keys: query.keys,
      ...(query.startTs && { startTs: query.startTs }),
      ...(query.endTs && { endTs: query.endTs }),
      ...(query.interval && { interval: query.interval }),
      ...(query.limit && { limit: query.limit }),
      ...(query.agg && { agg: query.agg }),
      ...(query.orderBy && { orderBy: query.orderBy }),
      ...(query.useStrictDataTypes && { useStrictDataTypes: query.useStrictDataTypes }),
    };

    return this.get<TelemetryData>(
      `/plugins/telemetry/${entityType}/${entityId}/values/timeseries`,
      { params }
    );
  }

  /**
   * Get latest telemetry data for entity
   */
  async getLatestTelemetry(
    entityType: string,
    entityId: string,
    keys?: string
  ): Promise<TelemetryData> {
    const params = keys ? { keys } : {};
    return this.get<TelemetryData>(
      `/plugins/telemetry/${entityType}/${entityId}/values/timeseries`,
      { params }
    );
  }

  /**
   * Get attributes for entity
   */
  async getAttributes(
    entityType: string,
    entityId: string,
    scope: TelemetryScope,
    keys?: string
  ): Promise<AttributeData> {
    const params = keys ? { keys } : {};
    return this.get<AttributeData>(
      `/plugins/telemetry/${entityType}/${entityId}/values/attributes/${scope}`,
      { params }
    );
  }

  /**
   * Save entity attributes
   */
  async saveAttributes(
    entityType: string,
    entityId: string,
    scope: TelemetryScope,
    attributes: Record<string, any>
  ): Promise<void> {
    return this.post<void>(
      `/plugins/telemetry/${entityType}/${entityId}/${scope}`,
      attributes
    );
  }

  /**
   * Delete entity attributes
   */
  async deleteAttributes(
    entityType: string,
    entityId: string,
    scope: TelemetryScope,
    keys: string[]
  ): Promise<void> {
    const params = { keys: keys.join(',') };
    return this.delete<void>(
      `/plugins/telemetry/${entityType}/${entityId}/${scope}`,
      { params }
    );
  }

  /**
   * Save telemetry data
   */
  async saveTelemetry(
    entityType: string,
    entityId: string,
    telemetryData: Record<string, any>,
    scope?: TelemetryScope
  ): Promise<void> {
    const url = scope
      ? `/plugins/telemetry/${entityType}/${entityId}/${scope}`
      : `/plugins/telemetry/${entityType}/${entityId}/timeseries/any`;
    
    return this.post<void>(url, telemetryData);
  }

  /**
   * Delete telemetry data
   */
  async deleteTelemetry(
    entityType: string,
    entityId: string,
    keys: string[],
    deleteAllDataForKeys?: boolean,
    startTs?: number,
    endTs?: number,
    rewriteLatestIfDeleted?: boolean
  ): Promise<void> {
    const params = {
      keys: keys.join(','),
      ...(deleteAllDataForKeys !== undefined && { deleteAllDataForKeys }),
      ...(startTs && { startTs }),
      ...(endTs && { endTs }),
      ...(rewriteLatestIfDeleted !== undefined && { rewriteLatestIfDeleted }),
    };

    return this.delete<void>(
      `/plugins/telemetry/${entityType}/${entityId}/timeseries/delete`,
      { params }
    );
  }

  /**
   * Get telemetry keys for entity
   */
  async getTelemetryKeys(entityType: string, entityId: string): Promise<string[]> {
    return this.get<string[]>(`/plugins/telemetry/${entityType}/${entityId}/keys/timeseries`);
  }

  /**
   * Get attribute keys for entity
   */
  async getAttributeKeys(
    entityType: string,
    entityId: string,
    scope: TelemetryScope
  ): Promise<string[]> {
    return this.get<string[]>(
      `/plugins/telemetry/${entityType}/${entityId}/keys/attributes/${scope}`
    );
  }
}

// Factory function for creating telemetry service instance
export const createTelemetryService = (httpClient: HttpClient): TelemetryService => {
  return new TelemetryService(httpClient);
};