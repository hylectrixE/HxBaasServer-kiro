/**
 * ThingsBoard-specific TypeScript interfaces and types
 */

import type { PageLink, PageData } from './api';
import type { User as AuthUser } from './auth';

// Base entity interface
export interface EntityId {
  id: string;
  entityType: string;
}

export interface BaseEntity {
  id: EntityId;
  createdTime: number;
  name: string;
  label?: string;
  additionalInfo?: Record<string, any>;
}

// User and Authority types
export const UserAuthority = {
  SYS_ADMIN: 'SYS_ADMIN',
  TENANT_ADMIN: 'TENANT_ADMIN',
  CUSTOMER_USER: 'CUSTOMER_USER'
} as const;

export type UserAuthority = typeof UserAuthority[keyof typeof UserAuthority];

export interface User {
  id: EntityId;
  email: string;
  firstName: string;
  lastName: string;
  authority: UserAuthority;
  tenantId?: EntityId;
  customerId?: EntityId;
  phone?: string;
  additionalInfo?: Record<string, any>;
}

// Device types
export interface DeviceProfile {
  id: EntityId;
  name: string;
  type: string;
  transportType: string;
  description?: string;
  defaultRuleChainId?: EntityId;
  defaultDashboardId?: EntityId;
  defaultQueueName?: string;
}

export interface DeviceCredentials {
  id: EntityId;
  deviceId: EntityId;
  credentialsType: string;
  credentialsId: string;
  credentialsValue?: string;
}

export interface Device extends BaseEntity {
  tenantId: EntityId;
  customerId?: EntityId;
  customerTitle?: string;
  customerIsPublic?: boolean;
  type: string;
  deviceProfileId: EntityId;
  deviceProfileName?: string;
  deviceData?: {
    configuration?: Record<string, any>;
    transportConfiguration?: Record<string, any>;
  };
}

// Dashboard types
export interface DashboardConfiguration {
  timewindow?: {
    displayValue?: string;
    selectedTab?: number;
    realtime?: {
      realtimeType?: number;
      interval?: number;
      timewindowMs?: number;
    };
    history?: {
      historyType?: number;
      interval?: number;
      timewindowMs?: number;
      fixedTimewindow?: {
        startTimeMs?: number;
        endTimeMs?: number;
      };
    };
  };
  settings?: Record<string, any>;
  widgets?: Record<string, any>;
  states?: Record<string, any>;
  entityAliases?: Record<string, any>;
  filters?: Record<string, any>;
  gridSettings?: {
    backgroundColor?: string;
    columns?: number;
    margin?: number;
    outerMargin?: boolean;
    autoFillHeight?: boolean;
  };
}

export interface DashboardInfo {
  id: EntityId;
  tenantId: EntityId;
  customerId?: EntityId;
  title: string;
  description?: string;
  image?: string;
  mobileHide?: boolean;
  mobileOrder?: number;
  assignedCustomers?: EntityId[];
  publicCustomers?: EntityId[];
}

export interface Dashboard extends DashboardInfo {
  configuration: DashboardConfiguration;
}

export interface HomeDashboard {
  dashboardId?: EntityId;
  hideDashboardToolbar?: boolean;
}

// Alarm types
export const AlarmSeverity = {
  CRITICAL: 'CRITICAL',
  MAJOR: 'MAJOR',
  MINOR: 'MINOR',
  WARNING: 'WARNING',
  INDETERMINATE: 'INDETERMINATE'
} as const;

export type AlarmSeverity = typeof AlarmSeverity[keyof typeof AlarmSeverity];

export const AlarmStatus = {
  ACTIVE_UNACK: 'ACTIVE_UNACK',
  ACTIVE_ACK: 'ACTIVE_ACK',
  CLEARED_UNACK: 'CLEARED_UNACK',
  CLEARED_ACK: 'CLEARED_ACK'
} as const;

export type AlarmStatus = typeof AlarmStatus[keyof typeof AlarmStatus];

export interface AlarmInfo {
  id: EntityId;
  tenantId: EntityId;
  customerId?: EntityId;
  type: string;
  originator: EntityId;
  originatorName: string;
  severity: AlarmSeverity;
  status: AlarmStatus;
  acknowledged: boolean;
  cleared: boolean;
  assigneeId?: EntityId;
  startTs: number;
  endTs?: number;
  ackTs?: number;
  clearTs?: number;
  details?: Record<string, any>;
  propagate?: boolean;
  propagateToOwner?: boolean;
  propagateToTenant?: boolean;
}

export interface AlarmQuery {
  entityId?: EntityId;
  entityFilter?: any;
  pageLink: PageLink;
  timeWindow?: number;
  typeList?: string[];
  statusList?: AlarmStatus[];
  severityList?: AlarmSeverity[];
  searchPropagatedAlarms?: boolean;
  assigneeId?: EntityId;
}

// Asset types
export interface AssetProfile {
  id: EntityId;
  name: string;
  description?: string;
  image?: string;
  defaultRuleChainId?: EntityId;
  defaultDashboardId?: EntityId;
  defaultQueueName?: string;
}

export interface Asset extends BaseEntity {
  tenantId: EntityId;
  customerId?: EntityId;
  type: string;
  assetProfileId?: EntityId;
}

// Telemetry types
export interface TelemetryData {
  [key: string]: Array<{
    ts: number;
    value: string;
  }>;
}

export interface AttributeData {
  [key: string]: Array<{
    lastUpdateTs: number;
    key: string;
    value: any;
  }>;
}

export const TelemetryScope = {
  CLIENT_SCOPE: 'CLIENT_SCOPE',
  SERVER_SCOPE: 'SERVER_SCOPE',
  SHARED_SCOPE: 'SHARED_SCOPE'
} as const;

export type TelemetryScope = typeof TelemetryScope[keyof typeof TelemetryScope];

// Relation types
export interface EntityRelation {
  from: EntityId;
  to: EntityId;
  type: string;
  typeGroup?: string;
  additionalInfo?: Record<string, any>;
}

export interface EntityRelationInfo extends EntityRelation {
  fromName?: string;
  toName?: string;
}

// Query types
export interface EntityFilter {
  type: string;
  resolveMultiple?: boolean;
}

export interface EntitySearchQuery {
  entityFilter: EntityFilter;
  pageLink: PageLink;
}

// Service interfaces
export interface DeviceService {
  getDevices(pageLink: PageLink): Promise<PageData<Device>>;
  getDevice(deviceId: string): Promise<Device>;
  saveDevice(device: Device): Promise<Device>;
  deleteDevice(deviceId: string): Promise<void>;
  getDeviceCredentials(deviceId: string): Promise<DeviceCredentials>;
  updateDeviceCredentials(credentials: DeviceCredentials): Promise<DeviceCredentials>;
  getDeviceTypes(): Promise<string[]>;
  getDevicesByType(deviceType: string, pageLink: PageLink): Promise<PageData<Device>>;
  assignDeviceToCustomer(customerId: string, deviceId: string): Promise<Device>;
  unassignDeviceFromCustomer(deviceId: string): Promise<Device>;
}

export interface DashboardService {
  getDashboards(pageLink: PageLink, user?: AuthUser): Promise<PageData<DashboardInfo>>;
  getDashboard(dashboardId: string): Promise<Dashboard>;
  saveDashboard(dashboard: Dashboard): Promise<Dashboard>;
  deleteDashboard(dashboardId: string): Promise<void>;
  getHomeDashboard(): Promise<HomeDashboard>;
  setHomeDashboard(dashboardId: string): Promise<HomeDashboard>;
  assignDashboardToCustomer(customerId: string, dashboardId: string): Promise<Dashboard>;
  unassignDashboardFromCustomer(dashboardId: string): Promise<Dashboard>;
  generateEmbedUrl(dashboardId: string, jwt: string): string;
}

export interface AlarmService {
  getAlarms(query: AlarmQuery): Promise<PageData<AlarmInfo>>;
  getAlarm(alarmId: string): Promise<AlarmInfo>;
  acknowledgeAlarm(alarmId: string): Promise<void>;
  clearAlarm(alarmId: string): Promise<void>;
  deleteAlarm(alarmId: string): Promise<void>;
  getAlarmTypes(): Promise<string[]>;
  getHighestAlarmSeverity(entityId: string, entityType: string): Promise<AlarmSeverity | null>;
}

export interface AssetService {
  getAssets(pageLink: PageLink): Promise<PageData<Asset>>;
  getAsset(assetId: string): Promise<Asset>;
  saveAsset(asset: Asset): Promise<Asset>;
  deleteAsset(assetId: string): Promise<void>;
  getAssetTypes(): Promise<string[]>;
  getAssetsByType(assetType: string, pageLink: PageLink): Promise<PageData<Asset>>;
  assignAssetToCustomer(customerId: string, assetId: string): Promise<Asset>;
  unassignAssetFromCustomer(assetId: string): Promise<Asset>;
}