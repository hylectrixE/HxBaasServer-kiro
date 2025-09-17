/**
 * Connection status indicator component
 */

import React from 'react';
import {
  Box,
  Chip,
  Tooltip,
  Typography,
  CircularProgress,
} from '@mui/material';
import {
  Wifi as ConnectedIcon,
  WifiOff as DisconnectedIcon,
  Error as ErrorIcon,
  Refresh as ReconnectingIcon,
} from '@mui/icons-material';
import type { ConnectionStatus } from '../../types/telemetry';

interface ConnectionStatusProps {
  status: ConnectionStatus;
  lastUpdate?: Date;
  errorMessage?: string;
  onRetry?: () => void;
  compact?: boolean;
}

const statusConfig = {
  CONNECTING: {
    label: 'Connecting',
    color: 'warning' as const,
    icon: <CircularProgress size={16} />,
  },
  CONNECTED: {
    label: 'Connected',
    color: 'success' as const,
    icon: <ConnectedIcon fontSize="small" />,
  },
  DISCONNECTED: {
    label: 'Disconnected',
    color: 'default' as const,
    icon: <DisconnectedIcon fontSize="small" />,
  },
  ERROR: {
    label: 'Error',
    color: 'error' as const,
    icon: <ErrorIcon fontSize="small" />,
  },
  RECONNECTING: {
    label: 'Reconnecting',
    color: 'warning' as const,
    icon: <ReconnectingIcon fontSize="small" className="animate-spin" />,
  },
};

export const ConnectionStatusIndicator: React.FC<ConnectionStatusProps> = ({
  status,
  lastUpdate,
  errorMessage,
  onRetry,
  compact = false,
}) => {
  const config = statusConfig[status];

  const formatLastUpdate = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) {
      return 'Just now';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}m ago`;
    } else {
      return date.toLocaleTimeString();
    }
  };

  const tooltipContent = (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
        Connection Status: {config.label}
      </Typography>
      {lastUpdate && (
        <Typography variant="caption" display="block">
          Last update: {formatLastUpdate(lastUpdate)}
        </Typography>
      )}
      {errorMessage && (
        <Typography variant="caption" display="block" color="error">
          Error: {errorMessage}
        </Typography>
      )}
      {status === 'ERROR' && onRetry && (
        <Typography variant="caption" display="block" sx={{ mt: 1 }}>
          Click to retry connection
        </Typography>
      )}
    </Box>
  );

  if (compact) {
    return (
      <Tooltip title={tooltipContent} arrow>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            cursor: status === 'ERROR' && onRetry ? 'pointer' : 'default',
          }}
          onClick={status === 'ERROR' && onRetry ? onRetry : undefined}
        >
          {config.icon}
        </Box>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={tooltipContent} arrow>
      <Chip
        icon={config.icon}
        label={config.label}
        color={config.color}
        size="small"
        variant="outlined"
        clickable={status === 'ERROR' && !!onRetry}
        onClick={status === 'ERROR' && onRetry ? onRetry : undefined}
        sx={{
          '& .MuiChip-icon': {
            marginLeft: '8px',
          },
        }}
      />
    </Tooltip>
  );
};

export default ConnectionStatusIndicator;