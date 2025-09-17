/**
 * Authentication error display component for showing auth-specific errors
 */

import React from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Typography,
  Collapse,
  IconButton,
} from '@mui/material';
import {
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

export type AuthErrorType = 
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_EXPIRED' 
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'UNKNOWN';

interface AuthErrorDisplayProps {
  error: string | null;
  errorType?: AuthErrorType;
  show?: boolean;
  onClose?: () => void;
  onRetry?: () => void;
  showRetry?: boolean;
}

const ERROR_CONFIGS = {
  INVALID_CREDENTIALS: {
    severity: 'error' as const,
    icon: <ErrorIcon />,
    title: 'Invalid Credentials',
    description: 'The username or password you entered is incorrect. Please check your credentials and try again.',
  },
  TOKEN_EXPIRED: {
    severity: 'warning' as const,
    icon: <WarningIcon />,
    title: 'Session Expired',
    description: 'Your session has expired. Please log in again to continue.',
  },
  NETWORK_ERROR: {
    severity: 'error' as const,
    icon: <ErrorIcon />,
    title: 'Network Error',
    description: 'Unable to connect to the server. Please check your internet connection and try again.',
  },
  SERVER_ERROR: {
    severity: 'error' as const,
    icon: <ErrorIcon />,
    title: 'Server Error',
    description: 'The server encountered an error. Please try again later or contact support if the problem persists.',
  },
  UNAUTHORIZED: {
    severity: 'warning' as const,
    icon: <WarningIcon />,
    title: 'Unauthorized Access',
    description: 'You are not authorized to access this resource. Please log in with appropriate credentials.',
  },
  FORBIDDEN: {
    severity: 'error' as const,
    icon: <ErrorIcon />,
    title: 'Access Forbidden',
    description: 'You do not have permission to perform this action. Contact your administrator if you believe this is an error.',
  },
  UNKNOWN: {
    severity: 'error' as const,
    icon: <InfoIcon />,
    title: 'Authentication Error',
    description: 'An unexpected error occurred during authentication. Please try again.',
  },
};

export function AuthErrorDisplay({
  error,
  errorType = 'UNKNOWN',
  show = true,
  onClose,
  onRetry,
  showRetry = false,
}: AuthErrorDisplayProps) {
  if (!error || !show) {
    return null;
  }

  const config = ERROR_CONFIGS[errorType];
  
  // Determine error type from error message if not explicitly provided
  const detectedErrorType = detectErrorType(error);
  const finalConfig = errorType === 'UNKNOWN' ? ERROR_CONFIGS[detectedErrorType] : config;

  return (
    <Collapse in={show}>
      <Alert
        severity={finalConfig.severity}
        icon={finalConfig.icon}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {showRetry && onRetry && (
              <Button
                color="inherit"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={onRetry}
              >
                Retry
              </Button>
            )}
            {onClose && (
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={onClose}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            )}
          </Box>
        }
        sx={{ mb: 2 }}
      >
        <AlertTitle>{finalConfig.title}</AlertTitle>
        <Typography variant="body2" paragraph>
          {finalConfig.description}
        </Typography>
        {error !== finalConfig.description && (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            Details: {error}
          </Typography>
        )}
      </Alert>
    </Collapse>
  );
}

/**
 * Detect error type from error message
 */
function detectErrorType(error: string): AuthErrorType {
  const errorLower = error.toLowerCase();
  
  if (errorLower.includes('invalid') && (errorLower.includes('credential') || errorLower.includes('password') || errorLower.includes('username'))) {
    return 'INVALID_CREDENTIALS';
  }
  
  if (errorLower.includes('token') && (errorLower.includes('expired') || errorLower.includes('invalid'))) {
    return 'TOKEN_EXPIRED';
  }
  
  if (errorLower.includes('network') || errorLower.includes('connection') || errorLower.includes('timeout')) {
    return 'NETWORK_ERROR';
  }
  
  if (errorLower.includes('unauthorized') || errorLower.includes('401')) {
    return 'UNAUTHORIZED';
  }
  
  if (errorLower.includes('forbidden') || errorLower.includes('403')) {
    return 'FORBIDDEN';
  }
  
  if (errorLower.includes('server') || errorLower.includes('500') || errorLower.includes('502') || errorLower.includes('503')) {
    return 'SERVER_ERROR';
  }
  
  return 'UNKNOWN';
}

/**
 * Hook for managing auth error display state
 */
export function useAuthErrorDisplay() {
  const [error, setError] = React.useState<string | null>(null);
  const [errorType, setErrorType] = React.useState<AuthErrorType>('UNKNOWN');
  const [show, setShow] = React.useState(false);

  const showError = React.useCallback((errorMessage: string, type?: AuthErrorType) => {
    setError(errorMessage);
    setErrorType(type || detectErrorType(errorMessage));
    setShow(true);
  }, []);

  const hideError = React.useCallback(() => {
    setShow(false);
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
    setShow(false);
  }, []);

  return {
    error,
    errorType,
    show,
    showError,
    hideError,
    clearError,
  };
}