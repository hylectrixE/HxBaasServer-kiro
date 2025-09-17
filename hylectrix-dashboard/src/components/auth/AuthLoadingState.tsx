/**
 * Loading state component for authentication flows
 */


import {
  Box,
  CircularProgress,
  Typography,
  LinearProgress,
  Fade,
  Paper,
} from '@mui/material';
import { Security as SecurityIcon } from '@mui/icons-material';

interface AuthLoadingStateProps {
  message?: string;
  submessage?: string;
  variant?: 'circular' | 'linear' | 'minimal';
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
  fullScreen?: boolean;
}

export function AuthLoadingState({
  message = 'Authenticating...',
  submessage,
  variant = 'circular',
  size = 'medium',
  showIcon = true,
  fullScreen = false,
}: AuthLoadingStateProps) {
  const sizeMap = {
    small: { spinner: 24, icon: 32, spacing: 1 },
    medium: { spinner: 40, icon: 48, spacing: 2 },
    large: { spinner: 56, icon: 64, spacing: 3 },
  };

  const currentSize = sizeMap[size];

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: currentSize.spacing,
        p: fullScreen ? 4 : 2,
        textAlign: 'center',
      }}
    >
      {showIcon && (
        <Fade in timeout={300}>
          <SecurityIcon 
            sx={{ 
              fontSize: currentSize.icon, 
              color: 'primary.main',
              mb: 1,
            }} 
          />
        </Fade>
      )}

      {variant === 'circular' && (
        <Fade in timeout={500}>
          <CircularProgress size={currentSize.spinner} />
        </Fade>
      )}

      {variant === 'linear' && (
        <Box sx={{ width: '100%', maxWidth: 300 }}>
          <LinearProgress />
        </Box>
      )}

      <Fade in timeout={700}>
        <Box>
          <Typography 
            variant={size === 'large' ? 'h6' : 'body1'} 
            color="text.primary"
            gutterBottom={!!submessage}
          >
            {message}
          </Typography>
          
          {submessage && (
            <Typography 
              variant="body2" 
              color="text.secondary"
            >
              {submessage}
            </Typography>
          )}
        </Box>
      </Fade>
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          zIndex: 9999,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 2,
            minWidth: 300,
          }}
        >
          {content}
        </Paper>
      </Box>
    );
  }

  return content;
}

/**
 * Specific loading states for common auth scenarios
 */
export function LoginLoadingState() {
  return (
    <AuthLoadingState
      message="Signing in..."
      submessage="Please wait while we verify your credentials"
      variant="circular"
      size="medium"
    />
  );
}

export function LogoutLoadingState() {
  return (
    <AuthLoadingState
      message="Signing out..."
      submessage="Clearing your session"
      variant="linear"
      size="small"
      showIcon={false}
    />
  );
}

export function TokenRefreshLoadingState() {
  return (
    <AuthLoadingState
      message="Refreshing session..."
      variant="minimal"
      size="small"
      showIcon={false}
    />
  );
}

export function InitializingAuthState() {
  return (
    <AuthLoadingState
      message="Loading..."
      submessage="Initializing authentication"
      variant="circular"
      size="large"
      fullScreen
    />
  );
}