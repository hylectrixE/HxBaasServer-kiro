/**
 * Test file to verify service instances are properly exported
 */

import { describe, it, expect } from 'vitest';
import {
  deviceService,
  dashboardService,
  alarmService,
  assetService,
  DeviceService,
  DashboardService,
  AlarmService,
  AssetService
} from '../index';

describe('Service Instances', () => {
  it('should export deviceService instance', () => {
    expect(deviceService).toBeInstanceOf(DeviceService);
  });

  it('should export dashboardService instance', () => {
    expect(dashboardService).toBeInstanceOf(DashboardService);
  });

  it('should export alarmService instance', () => {
    expect(alarmService).toBeInstanceOf(AlarmService);
  });

  it('should export assetService instance', () => {
    expect(assetService).toBeInstanceOf(AssetService);
  });

  it('should have all service classes available for import', () => {
    expect(DeviceService).toBeDefined();
    expect(DashboardService).toBeDefined();
    expect(AlarmService).toBeDefined();
    expect(AssetService).toBeDefined();
  });
});