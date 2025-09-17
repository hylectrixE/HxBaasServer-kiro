/**
 * Test file to verify ThingsBoard services compile correctly
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpClient } from '../httpClient';
import { DeviceService } from '../deviceService';
import { DashboardService } from '../dashboardService';
import { AlarmService } from '../alarmService';
import { AssetService } from '../assetService';
import type { PageLink } from '../apiService';

// Mock HttpClient
vi.mock('../httpClient');

describe('ThingsBoard Services', () => {
  let mockHttpClient: HttpClient;
  let deviceService: DeviceService;
  let dashboardService: DashboardService;
  let alarmService: AlarmService;
  let assetService: AssetService;

  beforeEach(() => {
    mockHttpClient = new HttpClient();
    deviceService = new DeviceService(mockHttpClient);
    dashboardService = new DashboardService(mockHttpClient);
    alarmService = new AlarmService(mockHttpClient);
    assetService = new AssetService(mockHttpClient);
  });

  describe('DeviceService', () => {
    it('should be instantiated correctly', () => {
      expect(deviceService).toBeInstanceOf(DeviceService);
    });

    it('should have all required methods', () => {
      expect(typeof deviceService.getDevices).toBe('function');
      expect(typeof deviceService.getDevice).toBe('function');
      expect(typeof deviceService.saveDevice).toBe('function');
      expect(typeof deviceService.deleteDevice).toBe('function');
      expect(typeof deviceService.getDeviceCredentials).toBe('function');
      expect(typeof deviceService.getDeviceTypes).toBe('function');
    });
  });

  describe('DashboardService', () => {
    it('should be instantiated correctly', () => {
      expect(dashboardService).toBeInstanceOf(DashboardService);
    });

    it('should have all required methods', () => {
      expect(typeof dashboardService.getDashboards).toBe('function');
      expect(typeof dashboardService.getDashboard).toBe('function');
      expect(typeof dashboardService.saveDashboard).toBe('function');
      expect(typeof dashboardService.deleteDashboard).toBe('function');
      expect(typeof dashboardService.generateEmbedUrl).toBe('function');
    });
  });

  describe('AlarmService', () => {
    it('should be instantiated correctly', () => {
      expect(alarmService).toBeInstanceOf(AlarmService);
    });

    it('should have all required methods', () => {
      expect(typeof alarmService.getAlarms).toBe('function');
      expect(typeof alarmService.getAlarm).toBe('function');
      expect(typeof alarmService.acknowledgeAlarm).toBe('function');
      expect(typeof alarmService.clearAlarm).toBe('function');
      expect(typeof alarmService.getAlarmTypes).toBe('function');
    });
  });

  describe('AssetService', () => {
    it('should be instantiated correctly', () => {
      expect(assetService).toBeInstanceOf(AssetService);
    });

    it('should have all required methods', () => {
      expect(typeof assetService.getAssets).toBe('function');
      expect(typeof assetService.getAsset).toBe('function');
      expect(typeof assetService.saveAsset).toBe('function');
      expect(typeof assetService.deleteAsset).toBe('function');
      expect(typeof assetService.getAssetTypes).toBe('function');
    });
  });

  describe('Service Integration', () => {
    it('should create services with proper PageLink interface', () => {
      const pageLink: PageLink = {
        page: 0,
        pageSize: 10,
        sortProperty: 'name',
        sortOrder: 'ASC',
        textSearch: 'test'
      };

      expect(pageLink.page).toBe(0);
      expect(pageLink.pageSize).toBe(10);
      expect(pageLink.sortProperty).toBe('name');
      expect(pageLink.sortOrder).toBe('ASC');
      expect(pageLink.textSearch).toBe('test');
    });
  });
});