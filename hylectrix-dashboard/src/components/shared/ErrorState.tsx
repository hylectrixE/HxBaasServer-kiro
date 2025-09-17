/**
 * Error state components for displaying various error scenarios
 */


import {
  Box,
  Typography,
  Button,
  Alert,
  AlertTitle,
  Paper,
} from '@mui/material';
import {
  ErrorOutline,
  Refresh,

  Block,
} from '@mui/icons-material';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryText?: string;
  variant?: 'inline' | 'page' | 'card';
  severity?: 'error' | 'warning' | 'info';
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryText = 'Try Again',
  variant = 'inline',
  severity = 'error',
}: ErrorStateProps) {
  const getIcon = () => {
    switch (severity) {
      case 'warning':
        return <ErrorOutline sx={{ fontSize: 48, color: 'warning.main' }} />;
      case 'info':
        return <ErrorOutline sx={{ fontSize: 48, color: 'info.main' }} />;
      default:
        return <ErrorOutline sx={{ fontSize: 48, color: 'error.main' }} />;
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 2,
        p: variant === 'page' ? 4 : 2,
        minHeight: variant === 'page' ? '50vh' : 'auto',
      }}
    >
      {variant !== 'inline' && getIcon()}
      <Typography variant={variant === 'page' ? 'h5' : 'h6'} color="text.primary">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={onRetry}
          sx={{ mt: 1 }}
        >
          {retryText}
        </Button>
      )}
    </Box>
  );

  if (variant === 'inline') {
    return (
      <Alert severity={severity} action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            {retryText}
          </Button>
        )
      }>
        <AlertTitle>{title}</AlertTitle>
        {message}
      </Alert>
    );
  }

  if (variant === 'card') {
    return (
      <Paper elevation={1} sx={{ p: 2 }}>
        {content}
      </Paper>
    );
  }

  return content;
}

export interface NetworkErrorProps {
  onRetry?: () => void;
  variant?: 'inline' | 'page' | 'card';
}

export function NetworkError({ onRetry, variant = 'inline' }: NetworkErrorProps) {
  return (
    <ErrorState
      title="Connection Problem"
      message="Unable to connect to the server. Please check your internet connection and try again."
      onRetry={onRetry}
      retryText="Retry Connection"
      variant={variant}
      severity="warning"
    />
  );
}

export interface UnauthorizedErrorProps {
  onLogin?: () => void;
  variant?: 'inline' | 'page' | 'card';
}

export function UnauthorizedError({ onLogin, variant = 'page' }: UnauthorizedErrorProps) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 2,
        p: variant === 'page' ? 4 : 2,
        minHeight: variant === 'page' ? '50vh' : 'auto',
      }}
    >
      <Block sx={{ fontSize: 48, color: 'error.main' }} />
      <Typography variant={variant === 'page' ? 'h5' : 'h6'} color="text.primary">
        Access Denied
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
        You don't have permission to access this resource. Please contact your administrator or log in with appropriate credentials.
      </Typography>
      {onLogin && (
        <Button
          variant="contained"
          onClick={onLogin}
          sx={{ mt: 1 }}
        >
          Log In
        </Button>
      )}
    </Box>
  );

  if (variant === 'card') {
    return (
      <Paper elevation={1} sx={{ p: 2 }}>
        {content}
      </Paper>
    );
  }

  return content;
}

export interface NotFoundErrorProps {
  resource?: string;
  onGoBack?: () => void;
  variant?: 'inline' | 'page' | 'card';
}

export function NotFoundError({ 
  resource = 'resource', 
  onGoBack, 
  variant = 'page' 
}: NotFoundErrorProps) {
  return (
    <ErrorState
      title="Not Found"
      message={`The ${resource} you're looking for doesn't exist or has been removed.`}
      onRetry={onGoBack}
      retryText="Go Back"
      variant={variant}
      severity="info"
    />
  );
}