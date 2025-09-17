/**
 * Unit tests for alarm utility functions and logic
 */

import { describe, it, expect } from 'vitest';
import { AlarmSeverity, AlarmStatus } from '../../../types/thingsboard';

// Test alarm severity configuration
describe('Alarm Severity Configuration', () => {
  it('should have all severity levels defined', () => {
    const severities = Object.values(AlarmSeverity);
    
    expect(severities).toContain('CRITICAL');
    expect(severities).toContain('MAJOR');
    expect(severities).toContain('MINOR');
    expect(severities).toContain('WARNING');
    expect(severities).toContain('INDETERMINATE');
  });

  it('should have correct severity order by priority', () => {
    const severityPriority = {
      [AlarmSeverity.CRITICAL]: 5,
      [AlarmSeverity.MAJOR]: 4,
      [AlarmSeverity.MINOR]: 3,
      [AlarmSeverity.WARNING]: 2,
      [AlarmSeverity.INDETERMINATE]: 1,
    };

    expect(severityPriority[AlarmSeverity.CRITICAL]).toBeGreaterThan(
      severityPriority[AlarmSeverity.MAJOR]
    );
    expect(severityPriority[AlarmSeverity.MAJOR]).toBeGreaterThan(
      severityPriority[AlarmSeverity.MINOR]
    );
    expect(severityPriority[AlarmSeverity.MINOR]).toBeGreaterThan(
      severityPriority[AlarmSeverity.WARNING]
    );
    expect(severityPriority[AlarmSeverity.WARNING]).toBeGreaterThan(
      severityPriority[AlarmSeverity.INDETERMINATE]
    );
  });
});

// Test alarm status configuration
describe('Alarm Status Configuration', () => {
  it('should have all status levels defined', () => {
    const statuses = Object.values(AlarmStatus);
    
    expect(statuses).toContain('ACTIVE_UNACK');
    expect(statuses).toContain('ACTIVE_ACK');
    expect(statuses).toContain('CLEARED_UNACK');
    expect(statuses).toContain('CLEARED_ACK');
  });

  it('should correctly identify active alarms', () => {
    const activeStatuses = [AlarmStatus.ACTIVE_UNACK, AlarmStatus.ACTIVE_ACK];
    const clearedStatuses = [AlarmStatus.CLEARED_UNACK, AlarmStatus.CLEARED_ACK];

    activeStatuses.forEach(status => {
      expect(status.startsWith('ACTIVE')).toBe(true);
    });

    clearedStatuses.forEach(status => {
      expect(status.startsWith('CLEARED')).toBe(true);
    });
  });

  it('should correctly identify acknowledged alarms', () => {
    const acknowledgedStatuses = [AlarmStatus.ACTIVE_ACK, AlarmStatus.CLEARED_ACK];
    const unacknowledgedStatuses = [AlarmStatus.ACTIVE_UNACK, AlarmStatus.CLEARED_UNACK];

    acknowledgedStatuses.forEach(status => {
      expect(status.endsWith('ACK')).toBe(true);
    });

    unacknowledgedStatuses.forEach(status => {
      expect(status.endsWith('UNACK')).toBe(true);
    });
  });
});

// Test alarm action availability logic
describe('Alarm Action Availability', () => {
  it('should allow acknowledgment for unacknowledged alarms', () => {
    const canAcknowledge = (status: AlarmStatus, acknowledged: boolean) => {
      return !acknowledged && 
        (status === AlarmStatus.ACTIVE_UNACK || status === AlarmStatus.CLEARED_UNACK);
    };

    expect(canAcknowledge(AlarmStatus.ACTIVE_UNACK, false)).toBe(true);
    expect(canAcknowledge(AlarmStatus.CLEARED_UNACK, false)).toBe(true);
    expect(canAcknowledge(AlarmStatus.ACTIVE_ACK, true)).toBe(false);
    expect(canAcknowledge(AlarmStatus.CLEARED_ACK, true)).toBe(false);
  });

  it('should allow clearing for uncleared alarms', () => {
    const canClear = (status: AlarmStatus, cleared: boolean) => {
      return !cleared && 
        (status === AlarmStatus.ACTIVE_UNACK || status === AlarmStatus.ACTIVE_ACK);
    };

    expect(canClear(AlarmStatus.ACTIVE_UNACK, false)).toBe(true);
    expect(canClear(AlarmStatus.ACTIVE_ACK, false)).toBe(true);
    expect(canClear(AlarmStatus.CLEARED_UNACK, true)).toBe(false);
    expect(canClear(AlarmStatus.CLEARED_ACK, true)).toBe(false);
  });
});

// Test alarm filtering logic
describe('Alarm Filtering Logic', () => {
  it('should filter alarms by severity', () => {
    const alarms = [
      { severity: AlarmSeverity.CRITICAL },
      { severity: AlarmSeverity.MAJOR },
      { severity: AlarmSeverity.MINOR },
    ];

    const filterBySeverity = (alarms: any[], severities: AlarmSeverity[]) => {
      if (severities.length === 0) return alarms;
      return alarms.filter(alarm => severities.includes(alarm.severity));
    };

    const criticalOnly = filterBySeverity(alarms, [AlarmSeverity.CRITICAL]);
    expect(criticalOnly).toHaveLength(1);
    expect(criticalOnly[0].severity).toBe(AlarmSeverity.CRITICAL);

    const criticalAndMajor = filterBySeverity(alarms, [AlarmSeverity.CRITICAL, AlarmSeverity.MAJOR]);
    expect(criticalAndMajor).toHaveLength(2);

    const noFilter = filterBySeverity(alarms, []);
    expect(noFilter).toHaveLength(3);
  });

  it('should filter alarms by status', () => {
    const alarms = [
      { status: AlarmStatus.ACTIVE_UNACK },
      { status: AlarmStatus.ACTIVE_ACK },
      { status: AlarmStatus.CLEARED_ACK },
    ];

    const filterByStatus = (alarms: any[], statuses: AlarmStatus[]) => {
      if (statuses.length === 0) return alarms;
      return alarms.filter(alarm => statuses.includes(alarm.status));
    };

    const activeOnly = filterByStatus(alarms, [AlarmStatus.ACTIVE_UNACK, AlarmStatus.ACTIVE_ACK]);
    expect(activeOnly).toHaveLength(2);

    const unacknowledgedOnly = filterByStatus(alarms, [AlarmStatus.ACTIVE_UNACK]);
    expect(unacknowledgedOnly).toHaveLength(1);
    expect(unacknowledgedOnly[0].status).toBe(AlarmStatus.ACTIVE_UNACK);
  });

  it('should filter alarms by type', () => {
    const alarms = [
      { type: 'Temperature High' },
      { type: 'Humidity Low' },
      { type: 'Connection Lost' },
    ];

    const filterByType = (alarms: any[], types: string[]) => {
      if (types.length === 0) return alarms;
      return alarms.filter(alarm => types.includes(alarm.type));
    };

    const temperatureOnly = filterByType(alarms, ['Temperature High']);
    expect(temperatureOnly).toHaveLength(1);
    expect(temperatureOnly[0].type).toBe('Temperature High');

    const multipleTypes = filterByType(alarms, ['Temperature High', 'Humidity Low']);
    expect(multipleTypes).toHaveLength(2);
  });
});

// Test alarm sorting logic
describe('Alarm Sorting Logic', () => {
  it('should sort alarms by severity priority', () => {
    const alarms = [
      { severity: AlarmSeverity.MINOR },
      { severity: AlarmSeverity.CRITICAL },
      { severity: AlarmSeverity.MAJOR },
    ];

    const severityPriority = {
      [AlarmSeverity.CRITICAL]: 5,
      [AlarmSeverity.MAJOR]: 4,
      [AlarmSeverity.MINOR]: 3,
      [AlarmSeverity.WARNING]: 2,
      [AlarmSeverity.INDETERMINATE]: 1,
    };

    const sortedAlarms = [...alarms].sort((a, b) => 
      severityPriority[b.severity] - severityPriority[a.severity]
    );

    expect(sortedAlarms[0].severity).toBe(AlarmSeverity.CRITICAL);
    expect(sortedAlarms[1].severity).toBe(AlarmSeverity.MAJOR);
    expect(sortedAlarms[2].severity).toBe(AlarmSeverity.MINOR);
  });

  it('should sort alarms by timestamp', () => {
    const now = Date.now();
    const alarms = [
      { startTs: now - 3000 },
      { startTs: now - 1000 },
      { startTs: now - 2000 },
    ];

    const sortedByNewest = [...alarms].sort((a, b) => b.startTs - a.startTs);
    expect(sortedByNewest[0].startTs).toBe(now - 1000);
    expect(sortedByNewest[1].startTs).toBe(now - 2000);
    expect(sortedByNewest[2].startTs).toBe(now - 3000);

    const sortedByOldest = [...alarms].sort((a, b) => a.startTs - b.startTs);
    expect(sortedByOldest[0].startTs).toBe(now - 3000);
    expect(sortedByOldest[1].startTs).toBe(now - 2000);
    expect(sortedByOldest[2].startTs).toBe(now - 1000);
  });
});