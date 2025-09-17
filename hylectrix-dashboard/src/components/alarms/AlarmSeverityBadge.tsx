/**
 * Alarm severity badge component
 */

import { Chip, type ChipProps } from '@mui/material';
import { 
  Error as CriticalIcon,
  Warning as MajorIcon,
  Info as MinorIcon,
  NotificationImportant as WarningIcon,
  Help as IndeterminateIcon
} from '@mui/icons-material';
import { AlarmSeverity } from '../../types/thingsboard';

export interface AlarmSeverityBadgeProps {
  severity: AlarmSeverity;
  size?: ChipProps['size'];
  variant?: ChipProps['variant'];
  showIcon?: boolean;
}

const severityConfig = {
  [AlarmSeverity.CRITICAL]: {
    label: 'Critical',
    color: '#f44336' as const, // Red
    backgroundColor: '#ffebee' as const,
    icon: CriticalIcon,
  },
  [AlarmSeverity.MAJOR]: {
    label: 'Major',
    color: '#ff9800' as const, // Orange
    backgroundColor: '#fff3e0' as const,
    icon: MajorIcon,
  },
  [AlarmSeverity.MINOR]: {
    label: 'Minor',
    color: '#ffeb3b' as const, // Yellow
    backgroundColor: '#fffde7' as const,
    icon: MinorIcon,
  },
  [AlarmSeverity.WARNING]: {
    label: 'Warning',
    color: '#2196f3' as const, // Blue
    backgroundColor: '#e3f2fd' as const,
    icon: WarningIcon,
  },
  [AlarmSeverity.INDETERMINATE]: {
    label: 'Indeterminate',
    color: '#9e9e9e' as const, // Gray
    backgroundColor: '#f5f5f5' as const,
    icon: IndeterminateIcon,
  },
};

export function AlarmSeverityBadge({ 
  severity, 
  size = 'small', 
  variant = 'filled',
  showIcon = true 
}: AlarmSeverityBadgeProps) {
  const config = severityConfig[severity];
  
  if (!config) {
    return (
      <Chip
        label="Unknown"
        size={size}
        variant={variant}
        sx={{ 
          color: '#9e9e9e',
          backgroundColor: '#f5f5f5',
        }}
      />
    );
  }

  const IconComponent = config.icon;

  return (
    <Chip
      label={config.label}
      size={size}
      variant={variant}
      icon={showIcon ? <IconComponent /> : undefined}
      sx={{
        color: config.color,
        backgroundColor: variant === 'filled' ? config.backgroundColor : 'transparent',
        borderColor: variant === 'outlined' ? config.color : 'transparent',
        '& .MuiChip-icon': {
          color: config.color,
        },
        fontWeight: 'medium',
      }}
    />
  );
}