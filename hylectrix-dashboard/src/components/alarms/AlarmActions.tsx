/**
 * Alarm actions component for acknowledgment and clearing operations
 */

import React, { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  MoreVert as MoreIcon,
  CheckCircle as AckIcon,
  Clear as ClearIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import type { AlarmInfo } from '../../types/thingsboard';
import { AlarmStatus } from '../../types/thingsboard';

export interface AlarmActionsProps {
  alarm: AlarmInfo;
  onAcknowledge?: (alarmId: string) => Promise<void>;
  onClear?: (alarmId: string) => Promise<void>;
  onDelete?: (alarmId: string) => Promise<void>;
  disabled?: boolean;
}

export function AlarmActions({
  alarm,
  onAcknowledge,
  onClear,
  onDelete,
  disabled = false,
}: AlarmActionsProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = async (action: string, actionFn?: (alarmId: string) => Promise<void>) => {
    if (!actionFn) return;
    
    setLoading(action);
    try {
      await actionFn(alarm.id.id);
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    } finally {
      setLoading(null);
      handleClose();
    }
  };

  const canAcknowledge = !alarm.acknowledged && 
    (alarm.status === AlarmStatus.ACTIVE_UNACK || alarm.status === AlarmStatus.CLEARED_UNACK);
  
  const canClear = !alarm.cleared && 
    (alarm.status === AlarmStatus.ACTIVE_UNACK || alarm.status === AlarmStatus.ACTIVE_ACK);

  const hasActions = canAcknowledge || canClear || onDelete;

  if (!hasActions) {
    return null;
  }

  return (
    <>
      <Tooltip title="Actions">
        <IconButton
          size="small"
          onClick={handleClick}
          disabled={disabled || loading !== null}
        >
          {loading ? (
            <CircularProgress size={16} />
          ) : (
            <MoreIcon fontSize="small" />
          )}
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {canAcknowledge && onAcknowledge && (
          <MenuItem 
            onClick={() => handleAction('acknowledge', onAcknowledge)}
            disabled={loading === 'acknowledge'}
          >
            <ListItemIcon>
              {loading === 'acknowledge' ? (
                <CircularProgress size={16} />
              ) : (
                <AckIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>Acknowledge</ListItemText>
          </MenuItem>
        )}

        {canClear && onClear && (
          <MenuItem 
            onClick={() => handleAction('clear', onClear)}
            disabled={loading === 'clear'}
          >
            <ListItemIcon>
              {loading === 'clear' ? (
                <CircularProgress size={16} />
              ) : (
                <ClearIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>Clear</ListItemText>
          </MenuItem>
        )}

        {onDelete && (
          <MenuItem 
            onClick={() => handleAction('delete', onDelete)}
            disabled={loading === 'delete'}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              {loading === 'delete' ? (
                <CircularProgress size={16} />
              ) : (
                <DeleteIcon fontSize="small" color="error" />
              )}
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  );
}