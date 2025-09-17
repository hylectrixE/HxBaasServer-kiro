export * from './environment';
export * from './api';

// Re-export auth types with explicit naming to avoid conflicts
export type { 
  LoginCredentials, 
  AuthResponse, 
  AuthState, 
  AuthContextType,
  User as AuthUser, 
  UserAuthority as AuthUserAuthority 
} from './auth';

// Re-export ThingsBoard types
export type {
  EntityId,
  BaseEntity,
  User as ThingsBoardUser,
  UserAuthority as ThingsBoardUserAuthority,
  DeviceProfile,
  DeviceCredentials,
  Device,
  DashboardConfiguration,
  DashboardInfo,
  Dashboard,
  HomeDashboard,
  AlarmSeverity,
  AlarmStatus,
  AlarmInfo,
  AlarmQuery,
  AssetProfile,
  Asset,
  TelemetryData,
  AttributeData,
  TelemetryScope,
  EntityRelation,
  EntityRelationInfo,
  EntityFilter,
  EntitySearchQuery,
  DeviceService,
  DashboardService,
  AlarmService,
  AssetService
} from './thingsboard';

// Re-export telemetry types
export type {
  TelemetryValue,
  TelemetrySubscription,
  WebSocketCommand,
  WebSocketResponse,
  ConnectionStatus,
  ChartDataPoint,
  ChartSeries,
  ChartConfig,
  RealTimeUpdate,
  TelemetryError
} from './telemetry';

// Re-export ThingsBoard constants
export { 
  UserAuthority as ThingsBoardUserAuthorityValues,
  AlarmSeverity as AlarmSeverityValues,
  AlarmStatus as AlarmStatusValues,
  TelemetryScope as TelemetryScopeValues
} from './thingsboard';

// Re-export telemetry constants
export {
  TelemetryScope as TelemetryScopeConstants,
  ConnectionStatus as ConnectionStatusValues
} from './telemetry';