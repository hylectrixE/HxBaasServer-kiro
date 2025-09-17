/**
 * Tests for NotificationToast system
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ToastProvider, useToast, useNotifications } from '../NotificationToast';

// Test component that uses the toast hook
function TestComponent() {
  const toast = useToast();

  return (
    <div>
      <button onClick={() => toast.showSuccess('Success message')}>
        Show Success
      </button>
      <button onClick={() => toast.showError('Error message')}>
        Show Error
      </button>
      <button onClick={() => toast.showWarning('Warning message')}>
        Show Warning
      </button>
      <button onClick={() => toast.showInfo('Info message')}>
        Show Info
      </button>
      <button onClick={() => toast.clearAllToasts()}>
        Clear All
      </button>
    </div>
  );
}

// Test component that uses the notifications hook
function NotificationsTestComponent() {
  const notifications = useNotifications();

  return (
    <div>
      <button onClick={() => notifications.notifySuccess('Success')}>
        Notify Success
      </button>
      <button onClick={() => notifications.notifyError('Error')}>
        Notify Error
      </button>
      <button onClick={() => notifications.notifyApiError(new Error('API Error'))}>
        Notify API Error
      </button>
    </div>
  );
}

describe('ToastProvider and useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('shows success toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(screen.getByText('Success message')).toBeInTheDocument();
  });

  it('shows error toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Error'));
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('shows warning toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Warning'));
    expect(screen.getByText('Warning message')).toBeInTheDocument();
  });

  it('shows info toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Info'));
    expect(screen.getByText('Info message')).toBeInTheDocument();
  });

  it('clears all toasts', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));
    
    expect(screen.getByText('Success message')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Clear All'));
    
    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
    expect(screen.queryByText('Error message')).not.toBeInTheDocument();
  });

  it('auto-hides toasts after duration', () => {
    render(
      <ToastProvider defaultDuration={1000}>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(screen.getByText('Success message')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
  });

  it('limits number of toasts', () => {
    render(
      <ToastProvider maxToasts={2}>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));
    fireEvent.click(screen.getByText('Show Warning'));

    // Should only show the last 2 toasts
    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.getByText('Warning message')).toBeInTheDocument();
  });
});

describe('useNotifications', () => {
  it('handles different notification types', () => {
    render(
      <ToastProvider>
        <NotificationsTestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Notify Success'));
    expect(screen.getByText('Success')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Notify Error'));
    expect(screen.getByText('Error')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Notify API Error'));
    expect(screen.getByText('API Error')).toBeInTheDocument();
  });

  it('throws error when used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useToast must be used within a ToastProvider');

    consoleSpy.mockRestore();
  });
});