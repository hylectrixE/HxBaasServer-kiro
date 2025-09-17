/**
 * Tests for AppLayout component
 */

import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '../../contexts/AuthContext';
import { AppLayout } from '../AppLayout';

const theme = createTheme();

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider theme={theme}>
    <BrowserRouter>
      <AuthProvider>
        {children}
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
);

describe('AppLayout', () => {
  it('should render layout components', () => {
    render(
      <TestWrapper>
        <AppLayout />
      </TestWrapper>
    );

    // Check if the main layout elements are present
    expect(document.querySelector('nav')).toBeInTheDocument();
    expect(document.querySelector('main')).toBeInTheDocument();
  });
});