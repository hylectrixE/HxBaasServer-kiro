/**
 * Dashboard embedding component for secure iframe embedding with JWT authentication
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Paper,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  OpenInNew as OpenInNewIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/instances';
import type { Dashboard } from '../../types/thingsboard';

interface DashboardEmbedProps {
  dashboardId: string;
  height?: string | number;
  width?: string | number;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onError?: (error: string) => void;
  onLoad?: () => void;
}

interface EmbedError {
  type: 'auth' | 'network' | 'permission' | 'unknown';
  message: string;
}

export function DashboardEmbed({
  dashboardId,
  height = '600px',
  width = '100%',
  autoRefresh = true,
  refreshInterval = 300000, // 5 minutes
  onError,
  onLoad,
}: DashboardEmbedProps) {
  const { state: authState, refreshToken } = useAuth();
  const [embedUrl, setEmbedUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<EmbedError | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const refreshIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Generate embed URL with current JWT token
  const generateEmbedUrl = useCallback(async (): Promise<string> => {
    if (!authState.token) {
      throw new Error('No authentication token available');
    }

    try {
      // Verify dashboard access first
      const dashboardData = await dashboardService.getDashboard(dashboardId);
      setDashboard(dashboardData);
      
      // Establish authentication session for iframe embedding
      await dashboardService.establishAuthSession();
      
      // Use session-based embedding (no JWT in URL)
      const embedToken = await dashboardService.getEmbedToken();
      const url = dashboardService.generateEmbedUrl(dashboardId, embedToken);
      
      console.log('Dashboard embed URL:', url);
      
      return url;
    } catch (err) {
      const error = err as Error;
      if (error.message.includes('403') || error.message.includes('Forbidden')) {
        throw new Error('You do not have permission to view this dashboard');
      } else if (error.message.includes('404') || error.message.includes('Not Found')) {
        throw new Error('Dashboard not found');
      } else {
        throw new Error(`Failed to load dashboard: ${error.message}`);
      }
    }
  }, [dashboardId, authState.token]);

  // Load dashboard with error handling
  const loadDashboard = useCallback(async () => {
    if (!authState.isAuthenticated || !authState.token) {
      setError({
        type: 'auth',
        message: 'Authentication required to view dashboard',
      });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const url = await generateEmbedUrl();
      setEmbedUrl(url);
      setError(null);
    } catch (err) {
      const error = err as Error;
      let errorType: EmbedError['type'] = 'unknown';
      
      if (error.message.includes('permission')) {
        errorType = 'permission';
      } else if (error.message.includes('not found')) {
        errorType = 'network';
      } else if (error.message.includes('token') || error.message.includes('auth')) {
        errorType = 'auth';
      }

      const embedError: EmbedError = {
        type: errorType,
        message: error.message,
      };
      
      setError(embedError);
      onError?.(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [authState.isAuthenticated, authState.token, generateEmbedUrl, onError]);

  // Handle token refresh for embedded dashboard
  const handleTokenRefresh = useCallback(async () => {
    try {
      await refreshToken();
      // Reload dashboard with new token
      await loadDashboard();
    } catch (err) {
      setError({
        type: 'auth',
        message: 'Session expired. Please login again.',
      });
    }
  }, [refreshToken, loadDashboard]);

  // Handle iframe load event
  const handleIframeLoad = useCallback(() => {
    setIsLoading(false);
    onLoad?.();
  }, [onLoad]);

  // Handle iframe error event
  const handleIframeError = useCallback(() => {
    setError({
      type: 'network',
      message: 'Failed to load dashboard content',
    });
    setIsLoading(false);
  }, []);

  // Manual refresh function
  const handleRefresh = useCallback(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Toggle fullscreen mode
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }, [isFullscreen]);

  // Handle fullscreen change events
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Initial load and setup auto-refresh
  useEffect(() => {
    loadDashboard();

    // Setup auto-refresh if enabled
    if (autoRefresh && refreshInterval > 0) {
      refreshIntervalRef.current = setInterval(() => {
        handleTokenRefresh();
      }, refreshInterval);
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [loadDashboard, autoRefresh, refreshInterval, handleTokenRefresh]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  // Render error state
  if (error) {
    const getErrorSeverity = (type: EmbedError['type']) => {
      switch (type) {
        case 'auth':
          return 'warning';
        case 'permission':
          return 'error';
        case 'network':
          return 'error';
        default:
          return 'error';
      }
    };

    return (
      <Paper sx={{ p: 2, height, width }}>
        <Alert 
          severity={getErrorSeverity(error.type)}
          action={
            <IconButton
              color="inherit"
              size="small"
              onClick={handleRefresh}
            >
              <RefreshIcon />
            </IconButton>
          }
        >
          {error.message}
        </Alert>
      </Paper>
    );
  }

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        height,
        width,
        overflow: 'hidden',
        ...(isFullscreen && {
          height: '100vh',
          width: '100vw',
        }),
      }}
    >
      {/* Control buttons */}
      <Box
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 1000,
          display: 'flex',
          gap: 1,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderRadius: 1,
          p: 0.5,
        }}
      >
        <Tooltip title="Refresh Dashboard">
          <IconButton
            size="small"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
        
        <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
          <IconButton
            size="small"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
          </IconButton>
        </Tooltip>
        
        <Tooltip title="Open in New Tab">
          <IconButton
            size="small"
            onClick={() => embedUrl && window.open(embedUrl, '_blank')}
          >
            <OpenInNewIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Loading indicator */}
      {isLoading && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 999,
          }}
        >
          <CircularProgress />
        </Box>
      )}

      {/* Dashboard iframe */}
      {embedUrl && (
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={dashboard?.title || `Dashboard ${dashboardId}`}
          width="100%"
          height="100%"
          frameBorder="0"
          allowFullScreen
          onLoad={handleIframeLoad}
          onError={handleIframeError}

          style={{
            border: 'none',
            display: isLoading ? 'none' : 'block',
          }}
        />
      )}
    </Box>
  );
}