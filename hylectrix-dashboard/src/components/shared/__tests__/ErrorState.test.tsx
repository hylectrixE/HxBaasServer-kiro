/**
 * Tests for ErrorState components
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorState, NetworkError, UnauthorizedError, NotFoundError } from '../ErrorState';

describe('ErrorState', () => {
  it('renders error message', () => {
    render(
      <ErrorState
        title="Test Error"
        message="This is a test error message"
      />
    );

    expect(screen.getByText('Test Error')).toBeInTheDocument();
    expect(screen.getByText('This is a test error message')).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', () => {
    const mockRetry = vi.fn();
    render(
      <ErrorState
        title="Test Error"
        message="This is a test error message"
        onRetry={mockRetry}
        retryText="Try Again"
      />
    );

    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('renders inline variant as Alert', () => {
    render(
      <ErrorState
        title="Test Error"
        message="This is a test error message"
        variant="inline"
      />
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders different severity levels', () => {
    const { rerender } = render(
      <ErrorState
        title="Warning"
        message="This is a warning"
        severity="warning"
        variant="inline"
      />
    );

    expect(screen.getByRole('alert')).toHaveClass('MuiAlert-standardWarning');

    rerender(
      <ErrorState
        title="Error"
        message="This is an error"
        severity="error"
        variant="inline"
      />
    );

    expect(screen.getByRole('alert')).toHaveClass('MuiAlert-standardError');
  });
});

describe('NetworkError', () => {
  it('renders network error message', () => {
    render(<NetworkError />);

    expect(screen.getByText('Connection Problem')).toBeInTheDocument();
    expect(screen.getByText(/Unable to connect to the server/)).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', () => {
    const mockRetry = vi.fn();
    render(<NetworkError onRetry={mockRetry} />);

    const retryButton = screen.getByText('Retry Connection');
    fireEvent.click(retryButton);

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });
});

describe('UnauthorizedError', () => {
  it('renders unauthorized error message', () => {
    render(<UnauthorizedError />);

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.getByText(/You don't have permission/)).toBeInTheDocument();
  });

  it('calls onLogin when login button is clicked', () => {
    const mockLogin = vi.fn();
    render(<UnauthorizedError onLogin={mockLogin} />);

    const loginButton = screen.getByText('Log In');
    fireEvent.click(loginButton);

    expect(mockLogin).toHaveBeenCalledTimes(1);
  });
});

describe('NotFoundError', () => {
  it('renders not found error message', () => {
    render(<NotFoundError resource="device" />);

    expect(screen.getByText('Not Found')).toBeInTheDocument();
    expect(screen.getByText(/The device you're looking for/)).toBeInTheDocument();
  });

  it('calls onGoBack when go back button is clicked', () => {
    const mockGoBack = vi.fn();
    render(<NotFoundError onGoBack={mockGoBack} />);

    const goBackButton = screen.getByText('Go Back');
    fireEvent.click(goBackButton);

    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });
});