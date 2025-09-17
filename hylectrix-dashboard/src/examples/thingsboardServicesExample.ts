/**
 * Example usage of ThingsBoard API services
 * This file demonstrates how to use the implemented service layer
 */

import {
  deviceService,
  dashboardService,
  alarmService,
  assetService
} from '../services';
import type {
  AlarmQuery,
  PageLink
} from '../types';

/**
 * Example: Device Management Operations
 */
export async function deviceManagementExample() {
  try {
    // Create pagination parameters
    const pageLink: PageLink = {
      page: 0,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC',
      textSearch: 'sensor'
    };

    // Get devices with pagination
    const devicesPage = await deviceService.getDevices(pageLink);
    console.log('Devices:', devicesPage.data);
    console.log('Total devices:', devicesPage.totalElements);

    // Get device types
    const deviceTypes = await deviceService.getDeviceTypes();
    console.log('Available device types:', deviceTypes);

    // Get a specific device (if any exist)
    if (devicesPage.data.length > 0) {
      const device = await deviceService.getDevice(devicesPage.data[0].id.id);
      console.log('Device details:', device);

      // Get device credentials
      const credentials = await deviceService.getDeviceCredentials(device.id.id);
      console.log('Device credentials:', credentials);
    }

    // Example: Create a new device
    // Note: In a real implementation, you would need proper EntityId and other required fields
    // const newDevice: Partial<Device> = {
    //   name: 'Temperature Sensor 001',
    //   type: 'thermometer',
    //   label: 'Office Temperature Sensor'
    // };
    // const savedDevice = await deviceService.saveDevice(newDevice as Device);
    // console.log('Created device:', savedDevice);

  } catch (error) {
    console.error('Device management error:', error);
  }
}

/**
 * Example: Dashboard Management Operations
 */
export async function dashboardManagementExample() {
  try {
    const pageLink: PageLink = {
      page: 0,
      pageSize: 5,
      sortProperty: 'title',
      sortOrder: 'ASC'
    };

    // Get dashboards
    const dashboardsPage = await dashboardService.getDashboards(pageLink);
    console.log('Dashboards:', dashboardsPage.data);

    // Get home dashboard
    const homeDashboard = await dashboardService.getHomeDashboard();
    console.log('Home dashboard:', homeDashboard);

    // Generate embed URL for a dashboard (if any exist)
    if (dashboardsPage.data.length > 0) {
      const dashboardId = dashboardsPage.data[0].id.id;
      const jwt = 'example-jwt-token';
      const embedUrl = dashboardService.generateEmbedUrl(dashboardId, jwt);
      console.log('Dashboard embed URL:', embedUrl);

      // Get full dashboard details
      const dashboard = await dashboardService.getDashboard(dashboardId);
      console.log('Dashboard configuration:', dashboard.configuration);
    }

  } catch (error) {
    console.error('Dashboard management error:', error);
  }
}

/**
 * Example: Alarm Monitoring Operations
 */
export async function alarmMonitoringExample() {
  try {
    // Create alarm query
    const alarmQuery: AlarmQuery = {
      pageLink: {
        page: 0,
        pageSize: 20,
        sortProperty: 'startTs',
        sortOrder: 'DESC'
      },
      statusList: ['ACTIVE_UNACK', 'ACTIVE_ACK'],
      severityList: ['CRITICAL', 'MAJOR'],
      searchPropagatedAlarms: false
    };

    // Get alarms
    const alarmsPage = await alarmService.getAlarms(alarmQuery);
    console.log('Active alarms:', alarmsPage.data);

    // Get alarm types
    const alarmTypes = await alarmService.getAlarmTypes();
    console.log('Available alarm types:', alarmTypes);

    // Get alarms count by severity
    const severityCount = await alarmService.getAlarmsCountBySeverity();
    console.log('Alarms by severity:', severityCount);

    // Process alarms if any exist
    if (alarmsPage.data.length > 0) {
      const alarm = alarmsPage.data[0];
      console.log('Processing alarm:', alarm.type, alarm.severity);

      // Example: Acknowledge alarm
      // await alarmService.acknowledgeAlarm(alarm.id.id);
      // console.log('Alarm acknowledged');

      // Example: Subscribe to alarm updates
      const unsubscribe = alarmService.subscribeToAlarmUpdates(
        alarm.originator,
        (updatedAlarm) => {
          console.log('Alarm updated:', updatedAlarm);
        }
      );

      // Unsubscribe after some time
      setTimeout(() => {
        unsubscribe();
        console.log('Unsubscribed from alarm updates');
      }, 30000);
    }

  } catch (error) {
    console.error('Alarm monitoring error:', error);
  }
}

/**
 * Example: Asset Management Operations
 */
export async function assetManagementExample() {
  try {
    const pageLink: PageLink = {
      page: 0,
      pageSize: 10,
      sortProperty: 'name',
      sortOrder: 'ASC'
    };

    // Get assets
    const assetsPage = await assetService.getAssets(pageLink);
    console.log('Assets:', assetsPage.data);

    // Get asset types
    const assetTypes = await assetService.getAssetTypes();
    console.log('Available asset types:', assetTypes);

    // Get assets by type (if types exist)
    if (assetTypes.length > 0) {
      const assetsByType = await assetService.getAssetsByType(assetTypes[0], pageLink);
      console.log(`Assets of type ${assetTypes[0]}:`, assetsByType.data);
    }

    // Process assets if any exist
    if (assetsPage.data.length > 0) {
      const asset = assetsPage.data[0];
      console.log('Asset details:', asset);

      // Get asset attributes
      const attributes = await assetService.getAssetAttributes(asset.id.id, 'SERVER_SCOPE');
      console.log('Asset attributes:', attributes);

      // Get latest telemetry
      const telemetry = await assetService.getLatestAssetTelemetry(asset.id.id);
      console.log('Asset telemetry:', telemetry);
    }

    // Example: Create a new asset
    // Note: In a real implementation, you would need proper EntityId and other required fields
    // const newAsset: Partial<Asset> = {
    //   name: 'Building A',
    //   type: 'building',
    //   label: 'Main Office Building'
    // };
    // const savedAsset = await assetService.saveAsset(newAsset as Asset);
    // console.log('Created asset:', savedAsset);

  } catch (error) {
    console.error('Asset management error:', error);
  }
}

/**
 * Example: Comprehensive workflow combining multiple services
 */
export async function comprehensiveWorkflowExample() {
  try {
    console.log('Starting comprehensive ThingsBoard workflow...');

    // 1. Get devices and their alarms
    const devicePageLink: PageLink = { page: 0, pageSize: 5 };
    const devicesPage = await deviceService.getDevices(devicePageLink);
    
    for (const device of devicesPage.data) {
      console.log(`Processing device: ${device.name}`);
      
      // Get alarms for this device
      const deviceAlarmQuery: AlarmQuery = {
        entityId: device.id,
        pageLink: { page: 0, pageSize: 10 },
        statusList: ['ACTIVE_UNACK', 'ACTIVE_ACK']
      };
      
      const deviceAlarms = await alarmService.getAlarms(deviceAlarmQuery);
      console.log(`Device ${device.name} has ${deviceAlarms.totalElements} active alarms`);
    }

    // 2. Get assets and their relationships
    const assetPageLink: PageLink = { page: 0, pageSize: 5 };
    const assetsPage = await assetService.getAssets(assetPageLink);
    
    for (const asset of assetsPage.data) {
      console.log(`Processing asset: ${asset.name}`);
      
      // Get latest telemetry for asset
      const telemetry = await assetService.getLatestAssetTelemetry(asset.id.id);
      console.log(`Asset ${asset.name} telemetry keys:`, Object.keys(telemetry || {}));
    }

    // 3. Get dashboards for monitoring
    const dashboardPageLink: PageLink = { page: 0, pageSize: 3 };
    const dashboardsPage = await dashboardService.getDashboards(dashboardPageLink);
    
    console.log(`Found ${dashboardsPage.totalElements} dashboards for monitoring`);
    
    // Generate embed URLs for dashboards
    const jwt = 'example-jwt-token';
    for (const dashboard of dashboardsPage.data) {
      const embedUrl = dashboardService.generateEmbedUrl(dashboard.id.id, jwt);
      console.log(`Dashboard "${dashboard.title}" embed URL: ${embedUrl}`);
    }

    console.log('Comprehensive workflow completed successfully');

  } catch (error) {
    console.error('Comprehensive workflow error:', error);
  }
}

/**
 * Example: Error handling and retry logic
 */
export async function errorHandlingExample() {
  try {
    // Example of handling pagination errors
    const invalidPageLink: PageLink = {
      page: -1, // Invalid page number
      pageSize: 0, // Invalid page size
    };

    await deviceService.getDevices(invalidPageLink);
  } catch (error) {
    console.error('Expected error for invalid pagination:', error);
  }

  try {
    // Example of handling non-existent resource
    await deviceService.getDevice('non-existent-id');
  } catch (error) {
    console.error('Expected error for non-existent device:', error);
  }

  try {
    // Example of handling invalid alarm query
    const invalidAlarmQuery: AlarmQuery = {
      pageLink: { page: 0, pageSize: 10 },
      entityId: {
        id: 'invalid-id',
        entityType: 'INVALID_TYPE'
      }
    };

    await alarmService.getAlarms(invalidAlarmQuery);
  } catch (error) {
    console.error('Expected error for invalid alarm query:', error);
  }
}

// Export all examples for use in other parts of the application
export const thingsboardExamples = {
  deviceManagement: deviceManagementExample,
  dashboardManagement: dashboardManagementExample,
  alarmMonitoring: alarmMonitoringExample,
  assetManagement: assetManagementExample,
  comprehensiveWorkflow: comprehensiveWorkflowExample,
  errorHandling: errorHandlingExample
};