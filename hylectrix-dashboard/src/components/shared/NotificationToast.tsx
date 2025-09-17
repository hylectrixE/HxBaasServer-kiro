/**
 * Notification toast system for user feedback
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import {
  Snackbar,
  Alert,
  Slide,
} from '@mui/material';
import type { AlertColor, SlideProps } from '@mui/material';

export interface Toast {
  id: string;
  message: string;
  severity: AlertColor;
  duration?: number;
  action?: ReactNode;
}

interface ToastContextType {
  showToast: (message: string, severity?: AlertColor, duration?: number, action?: ReactNode) => void;
  showSuccess: (message: string, duration?: number) => void;
  showError: (message: string, duration?: number) => void;
  showWarning: (message: string, duration?: number) => void;
  showInfo: (message: string, duration?: number) => void;
  hideToast: (id: string) => void;
  clearAllToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

interface ToastProviderProps {
  children: ReactNode;
  maxToasts?: number;
  defaultDuration?: number;
}

export function ToastProvider({ 
  children, 
  maxToasts = 5, 
  defaultDuration = 6000 
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const showToast = useCallback((
    message: string, 
    severity: AlertColor = 'info', 
    duration = defaultDuration,
    action?: ReactNode
  ) => {
    const id = generateId();
    const newToast: Toast = { id, message, severity, duration, action };
    
    setToasts(prev => {
      const updated = [...prev, newToast];
      // Keep only the most recent toasts if we exceed maxToasts
      return updated.length > maxToasts ? updated.slice(-maxToasts) : updated;
    });

    // Auto-hide toast after duration
    if (duration > 0) {
      setTimeout(() => {
        hideToast(id);
      }, duration);
    }
  }, [defaultDuration, maxToasts]);

  const showSuccess = useCallback((message: string, duration?: number) => {
    showToast(message, 'success', duration);
  }, [showToast]);

  const showError = useCallback((message: string, duration?: number) => {
    showToast(message, 'error', duration);
  }, [showToast]);

  const showWarning = useCallback((message: string, duration?: number) => {
    showToast(message, 'warning', duration);
  }, [showToast]);

  const showInfo = useCallback((message: string, duration?: number) => {
    showToast(message, 'info', duration);
  }, [showToast]);

  const hideToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const clearAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const handleClose = (id: string) => (_: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    hideToast(id);
  };

  const contextValue: ToastContextType = {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideToast,
    clearAllToasts,
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {toasts.map((toast, index) => (
        <Snackbar
          key={toast.id}
          open={true}
          onClose={handleClose(toast.id)}
          TransitionComponent={SlideTransition}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={{
            // Stack multiple toasts vertically
            bottom: `${16 + index * 70}px !important`,
          }}
        >
          <Alert
            onClose={handleClose(toast.id)}
            severity={toast.severity}
            variant="filled"
            action={toast.action}
            sx={{ width: '100%' }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      ))}
    </ToastContext.Provider>
  );
}

// Hook for common toast patterns
export function useNotifications() {
  const toast = useToast();

  const notifySuccess = useCallback((message: string) => {
    toast.showSuccess(message);
  }, [toast]);

  const notifyError = useCallback((error: string | Error) => {
    const message = error instanceof Error ? error.message : error;
    toast.showError(message);
  }, [toast]);

  const notifyApiError = useCallback((error: any) => {
    let message = 'An unexpected error occurred';
    
    if (error?.response?.data?.message) {
      message = error.response.data.message;
    } else if (error?.message) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }
    
    toast.showError(message);
  }, [toast]);

  const notifyWarning = useCallback((message: string) => {
    toast.showWarning(message);
  }, [toast]);

  const notifyInfo = useCallback((message: string) => {
    toast.showInfo(message);
  }, [toast]);

  return {
    notifySuccess,
    notifyError,
    notifyApiError,
    notifyWarning,
    notifyInfo,
  };
}