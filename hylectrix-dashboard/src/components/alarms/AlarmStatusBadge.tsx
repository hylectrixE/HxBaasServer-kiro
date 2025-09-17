/**
 * Alarm status badge component
 */

import { Chip, type ChipProps } from '@mui/material';
import { 
  CheckCircle as AckedIcon,
  Clear as ClearedIcon,
  Notifications as ActiveIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { AlarmStatus } from '../../types/thingsboard';

export interface AlarmStatusBadgeProps {
  status: AlarmStatus;
  size?: ChipProps['size'];
  variant?: ChipProps['variant'];
  showIcon?: boolean;
}

const statusConfig = {
  [AlarmStatus.ACTIVE_UNACK]: {
    label: 'Active',
    color: '#f44336' as const, // Red
    backgroundColor: '#ffebee' as const,
    icon: ActiveIcon,
  },
  [AlarmStatus.ACTIVE_ACK]: {
    label: 'Acknowledged',
    color: '#ff9800' as const, // Orange
    backgroundColor: '#fff3e0' as const,
    icon: AckedIcon,
  },
  [AlarmStatus.CLEARED_UNACK]: {
    label: 'Cleared (Unack)',
    color: '#4caf50' as const, // Green
    backgroundColor: '#e8f5e8' as const,
    icon: ClearedIcon,
  },
  [AlarmStatus.CLEARED_ACK]: {
    label: 'Cleared',
    color: '#4caf50' as const, // Green
    backgroundColor: '#e8f5e8' as const,
    icon: CheckCircleIcon,
  },
};

export function AlarmStatusBadge({ 
  status, 
  size = 'small', 
  variant = 'filled',
  showIcon = true 
}: AlarmStatusBadgeProps) {
  const config = statusConfig[status];
  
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