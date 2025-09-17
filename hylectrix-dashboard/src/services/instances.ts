/**
 * Service instances - singleton exports
 */

import { httpClient } from './httpClient';
import { ThingsBoardApiService, BaseApiService } from './apiService';
import { DeviceService } from './deviceService';
import { DashboardService } from './dashboardService';
import { AlarmService } from './alarmService';
import { AssetService } from './assetService';
import { TelemetryService } from './telemetryService';
import { WebSocketService } from './websocketService';
import { UserService } from './userService';
import { AuthService } from './authService';
import { CustomerServiceImpl } from './customerService';

// Export singleton instances
export { httpClient };
export const apiService = new ThingsBoardApiService(httpClient);
export const baseApiService = new BaseApiService(httpClient);

// ThingsBoard-specific service instances
export const deviceService = new DeviceService(httpClient);
export const dashboardService = new DashboardService(httpClient);
export const alarmService = new AlarmService(httpClient);
export const assetService = new AssetService(httpClient);
export const telemetryService = new TelemetryService(httpClient);
export const userService = new UserService(httpClient);
export const authService = new AuthService();
export const customerService = new CustomerServiceImpl(httpClient);

// WebSocket service instance (will be initialized when needed)
export let websocketService: WebSocketService;

// Initialize WebSocket service
export const initializeWebSocketService = (config: {
  url: string;
  token: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}) => {
  websocketService = new WebSocketService(config);
  return websocketService;
};