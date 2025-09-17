/**
 * Error boundary specifically for handling role-based access and 403 errors
 */

import React, { Component, type ReactNode } from 'react';
import { Box, Alert, Button, Typography, Paper } from '@mui/material';
import { 
  Lock as LockIcon, 
  Dashboard as DashboardIcon, 
  Refresh as RefreshIcon 
} from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class RoleBasedErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log the error for debugging
    console.error('RoleBasedErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleGoToDashboard = () => {
    window.location.href = '/dashboard';
  };

  isAccessError(error: Error): boolean {
    const message = error.message.toLowerCase();
    return (
      message.includes('403') ||
      message.includes('forbidden') ||
      message.includes('unauthorized') ||
      message.includes('permission') ||
      message.includes('access denied')
    );
  }

  renderAccessDeniedError() {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          p: 4,
        }}
      >
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            maxWidth: 600,
            width: '100%',
          }}
        >
          <LockIcon
            sx={{
              fontSize: 64,
              color: 'error.main',
              mb: 2,
            }}
          />
          
          <Typography variant="h4" component="h1" gutterBottom>
            Access Denied
          </Typography>
          
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            You don't have permission to access this resource. This might be because:
          </Typography>

          <Box sx={{ textAlign: 'left', mb: 3 }}>
            <Typography variant="body2" component="li" sx={{ mb: 1 }}>
              You're logged in as a customer user trying to access tenant-level resources
            </Typography>
            <Typography variant="body2" component="li" sx={{ mb: 1 }}>
              Your account hasn't been assigned the necessary permissions
            </Typography>
            <Typography variant="body2" component="li" sx={{ mb: 1 }}>
              You need to be assigned to a customer to access customer resources
            </Typography>
            <Typography variant="body2" component="li">
              Your session may have expired
            </Typography>
          </Box>

          <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
            <Typography variant="body2">
              <strong>Customer users:</strong> You can view dashboards, assets, and devices assigned to your customer account, 
              but cannot create or modify them. Contact your administrator if you need additional permissions.
            </Typography>
          </Alert>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={this.handleRetry}
            >
              Try Again
            </Button>
            <Button
              variant="contained"
              startIcon={<DashboardIcon />}
              onClick={this.handleGoToDashboard}
            >
              Go to Dashboard
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  renderGenericError() {
    const { error } = this.state;
    
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          p: 4,
        }}
      >
        <Paper
          sx={{
            p: 4,
            textAlign: 'center',
            maxWidth: 600,
            width: '100%',
          }}
        >
          <Typography variant="h4" component="h1" gutterBottom color="error">
            Something went wrong
          </Typography>
          
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            An unexpected error occurred while loading this page.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
              <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                {error.message}
              </Typography>
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={this.handleRetry}
            >
              Try Again
            </Button>
            <Button
              variant="contained"
              startIcon={<DashboardIcon />}
              onClick={this.handleGoToDashboard}
            >
              Go to Dashboard
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  render() {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // If a custom fallback is provided, use it
      if (fallback) {
        return fallback;
      }

      // Check if this is an access-related error
      if (error && this.isAccessError(error)) {
        return this.renderAccessDeniedError();
      }

      // Render generic error
      return this.renderGenericError();
    }

    return children;
  }
}