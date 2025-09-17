/**
 * Diagnostic utilities to debug authentication and dashboard issues
 */

import { tokenStorage } from './tokenStorage';

export const runDiagnostics = () => {
  console.log('🔍 Running HylectrixEnergy Dashboard Diagnostics (Direct API)...');
  console.log('');
  
  // Check environment variables
  console.log('📋 Environment Configuration:');
  console.log('  VITE_THINGSBOARD_URL:', import.meta.env.VITE_THINGSBOARD_URL);
  console.log('  VITE_THINGSBOARD_API_URL:', import.meta.env.VITE_THINGSBOARD_API_URL);
  console.log('  VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
  console.log('  VITE_USE_DIRECT_CONNECTION:', import.meta.env.VITE_USE_DIRECT_CONNECTION);
  console.log('  Mode: Direct ThingsBoard API (Kong Gateway removed)');
  console.log('');
  
  // Check stored authentication
  console.log('🔐 Authentication Status:');
  const token = tokenStorage.getToken();
  const user = tokenStorage.getUser();
  const hasValidToken = tokenStorage.hasValidToken();
  
  console.log('  Has Token:', !!token);
  console.log('  Token Valid:', hasValidToken);
  console.log('  User:', user);
  
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('  Token Payload:', {
        sub: payload.sub,
        exp: new Date(payload.exp * 1000),
        iat: new Date(payload.iat * 1000),
        scopes: payload.scopes,
        tenantId: payload.tenantId,
        customerId: payload.customerId,
        userId: payload.userId,
        enabled: payload.enabled,
      });
    } catch (error) {
      console.log('  Token Parse Error:', error);
    }
  }
  console.log('');
  
  // Check API connectivity
  console.log('🌐 Direct API Connectivity:');
  const getThingsBoardUrl = () => {
    const host = import.meta.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
    const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
    return import.meta.env.VITE_THINGSBOARD_URL || `${protocol}://${host}`;
  };
  const thingsBoardUrl = getThingsBoardUrl();
  
  // Test server availability using login endpoint (no auth required)
  fetch(`${thingsBoardUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'test', password: 'test' })
  })
    .then(response => {
      console.log('  Server Status:', response.status);
      if (response.status === 401) {
        console.log('  ✅ ThingsBoard server is accessible (login endpoint responding)');
      } else if (response.status === 200) {
        console.log('  ⚠️ Test credentials worked (unexpected)');
      } else {
        console.log('  ⚠️ Unexpected response from login endpoint');
      }
      
      // Test authenticated endpoint if token exists
      if (token) {
        return fetch(`${thingsBoardUrl}/api/auth/user`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
      }
    })
    .then(response => {
      if (response) {
        console.log('  Auth API Status:', response.status);
        if (response.ok) {
          return response.json();
        } else {
          console.log('  ❌ Authentication failed - token may be expired');
          return null;
        }
      }
    })
    .then(data => {
      if (data) {
        console.log('  Auth API Data:', {
          email: data.email,
          authority: data.authority,
          tenantId: data.tenantId?.id
        });
        console.log('  ✅ Authentication API working');
      }
    })
    .catch(error => {
      console.log('  ❌ API Error:', error.message);
      console.log('  Troubleshooting:');
      console.log('    - Check if ThingsBoard is running on', thingsBoardUrl);
      console.log('    - Verify CORS settings in ThingsBoard');
      console.log('    - Check network connectivity');
    });
  
  console.log('');
  console.log('✅ Diagnostics completed. Check the results above.');
  console.log('💡 To test API manually, run: node test-direct-api.js');
};

// Make available globally for debugging
if (typeof window !== 'undefined') {
  (window as any).runDiagnostics = runDiagnostics;
}