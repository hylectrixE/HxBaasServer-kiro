/**
 * Telemetry-specific TypeScript interfaces and types
 */

import type { EntityId } from './thingsboard';

// Telemetry data types
export interface TelemetryValue {
  ts: number;
  value: string | number | boolean;
}

export interface TelemetryData {
  [key: string]: TelemetryValue[];
}

export interface AttributeValue {
  lastUpdateTs: number;
  key: string;
  value: any;
}

export interface AttributeData {
  [key: string]: AttributeValue[];
}

export const TelemetryScope = {
  CLIENT_SCOPE: 'CLIENT_SCOPE',
  SERVER_SCOPE: 'SERVER_SCOPE',
  SHARED_SCOPE: 'SHARED_SCOPE'
} as const;

export type TelemetryScope = typeof TelemetryScope[keyof typeof TelemetryScope];

// WebSocket subscription types
export interface TelemetrySubscription {
  entityId: EntityId;
  keys: string[];
  startTs?: number;
  endTs?: number;
  interval?: number;
  limit?: number;
  agg?: 'NONE' | 'MIN' | 'MAX' | 'AVG' | 'SUM' | 'COUNT';
}

export interface WebSocketCommand {
  cmdId: number;
  entityType: string;
  entityId: string;
  scope?: TelemetryScope;
  keys?: string;
  startTs?: number;
  endTs?: number;
  interval?: number;
  limit?: number;
  agg?: string;
}

export interface WebSocketResponse {
  cmdId: number;
  data?: TelemetryData;
  subscriptionId?: number;
  errorCode?: number;
  errorMsg?: string;
}

// Connection status
export const ConnectionStatus = {
  CONNECTING: 'CONNECTING',
  CONNECTED: 'CONNECTED',
  DISCONNECTED: 'DISCONNECTED',
  ERROR: 'ERROR',
  RECONNECTING: 'RECONNECTING'
} as const;

export type ConnectionStatus = typeof ConnectionStatus[keyof typeof ConnectionStatus];

// Chart data types
export interface ChartDataPoint {
  timestamp: number;
  value: number;
  formattedTime: string;
}

export interface ChartSeries {
  key: string;
  name: string;
  data: ChartDataPoint[];
  color?: string;
  unit?: string;
}

export interface ChartConfig {
  title: string;
  series: ChartSeries[];
  timeRange: {
    start: number;
    end: number;
  };
  refreshInterval?: number;
  yAxisLabel?: string;
  showLegend?: boolean;
  showGrid?: boolean;
}

// Real-time update types
export interface RealTimeUpdate {
  entityId: EntityId;
  data: TelemetryData;
  timestamp: number;
}

export interface TelemetryError {
  code: string;
  message: string;
  entityId?: EntityId;
  timestamp: number;
}