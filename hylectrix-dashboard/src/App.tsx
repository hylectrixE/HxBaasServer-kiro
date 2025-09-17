/**
 * Main application component with routing and lazy loading
 */
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/scrolling.css';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { ToastProvider, LoadingSpinner } from './components/shared';
import { UserAuthority } from './types/auth';
import { LoginPage } from './components/auth';
import { runDiagnostics } from './utils/diagnostics';
import { initializePerformanceMonitoring } from './utils/performance';

// Lazy load page components for code splitting
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DevicesPage = lazy(() => import('./pages/DevicesPage'));
const AssetsPage = lazy(() => import('./pages/AssetsPage'));
const AlarmsPage = lazy(() => import('./pages/AlarmsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage'));
const TelemetryPage = lazy(() => import('./pages/TelemetryPage'));

// Run diagnostics in development
if (import.meta.env.DEV) {
  setTimeout(runDiagnostics, 2000);
}

// Initialize performance monitoring
initializePerformanceMonitoring();

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <Router>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route 
              path="/unauthorized" 
              element={
                <Suspense fallback={<LoadingSpinner />}>
                  <UnauthorizedPage />
                </Suspense>
              } 
            />

            {/* Protected routes with layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute key="protected-routes">
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* Default redirect to dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              
              {/* Dashboard - accessible to all authenticated users */}
              <Route 
                path="dashboard" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <DashboardPage />
                  </Suspense>
                } 
              />
              
              {/* Devices - accessible to all authenticated users */}
              <Route 
                path="devices" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <DevicesPage />
                  </Suspense>
                } 
              />
              
              {/* Assets - accessible to all authenticated users */}
              <Route 
                path="assets" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <AssetsPage />
                  </Suspense>
                } 
              />
              
              {/* Alarms - accessible to all authenticated users */}
              <Route 
                path="alarms" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <AlarmsPage />
                  </Suspense>
                } 
              />
              
              {/* Telemetry - accessible to all authenticated users */}
              <Route 
                path="telemetry" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <TelemetryPage />
                  </Suspense>
                } 
              />
              
              {/* Profile - accessible to all authenticated users */}
              <Route 
                path="profile" 
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <ProfilePage />
                  </Suspense>
                } 
              />
              
              {/* Settings - only for SYS_ADMIN and TENANT_ADMIN */}
              <Route
                path="settings"
                element={
                  <ProtectedRoute
                    requiredAuthorities={[UserAuthority.SYS_ADMIN, UserAuthority.TENANT_ADMIN]}
                  >
                    <Suspense fallback={<LoadingSpinner />}>
                      <SettingsPage />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Catch all route - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
