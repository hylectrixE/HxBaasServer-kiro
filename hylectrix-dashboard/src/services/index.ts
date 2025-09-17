/**
 * Services module exports
 */

// HTTP Client
export { HttpClient, httpClient } from './httpClient';

// API Services
export { 
  BaseApiService, 
  ThingsBoardApiService,
  createThingsBoardApiService,
  createBaseApiService,
  type ApiService,
  type PageLink,
  type PageData 
} from './apiService';

// Service instances
export { 
  apiService, 
  baseApiService,
  deviceService,
  dashboardService,
  alarmService,
  assetService,
  telemetryService,
  websocketService,
  customerService,
  initializeWebSocketService
} from './instances';

// Authentication Service
export { AuthService, authService } from './authService';

// ThingsBoard API Services
export { DeviceService, createDeviceService } from './deviceService';
export { DashboardService, createDashboardService } from './dashboardService';
export { AlarmService, createAlarmService } from './alarmService';
export { AssetService, createAssetService } from './assetService';
export { TelemetryService, createTelemetryService } from './telemetryService';
export { WebSocketService, createWebSocketService } from './websocketService';
export { CustomerServiceImpl, createCustomerService, type Customer, type CustomerService } from './customerService';