/**
 * Debug script to test authentication flow and identify issues
 */

const API_BASE_URL = process.env.VITE_THINGSBOARD_API_URL || 'http://localhost:8080';

// Test credentials
const TEST_CREDENTIALS = {
  username: 'tenant@thingsboard.org',
  password: 'tenant'
};

async function debugAuthFlow() {
  console.log('🔍 Debugging Authentication Flow');
  console.log('='.repeat(50));

  try {
    // Step 1: Test login
    console.log('1. Testing login...');
    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(TEST_CREDENTIALS),
    });

    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status} ${loginResponse.statusText}`);
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login successful');
    console.log('Token length:', loginData.token?.length || 0);
    console.log('Refresh token length:', loginData.refreshToken?.length || 0);

    // Step 2: Parse JWT token
    console.log('\n2. Parsing JWT token...');
    if (loginData.token) {
      try {
        const tokenParts = loginData.token.split('.');
        const payload = JSON.parse(atob(tokenParts[1]));
        console.log('Token payload:', {
          sub: payload.sub,
          exp: new Date(payload.exp * 1000).toISOString(),
          iat: new Date(payload.iat * 1000).toISOString(),
          scopes: payload.scopes,
          tenantId: payload.tenantId,
          customerId: payload.customerId,
          userId: payload.userId,
          enabled: payload.enabled,
        });
        
        // Check if token is expired
        const now = Date.now() / 1000;
        const isExpired = payload.exp < now;
        console.log('Token expired:', isExpired);
        
        if (isExpired) {
          console.log('⚠️ Token is already expired!');
        } else {
          console.log('✅ Token is valid');
        }
      } catch (error) {
        console.log('❌ Failed to parse token:', error.message);
      }
    }

    // Step 3: Test authenticated endpoint
    console.log('\n3. Testing authenticated endpoint...');
    const userResponse = await fetch(`${API_BASE_URL}/api/auth/user`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loginData.token}`,
        'Content-Type': 'application/json',
      },
    });

    if (userResponse.ok) {
      const userData = await userResponse.json();
      console.log('✅ User data retrieved:', {
        id: userData.id?.id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        authority: userData.authority,
        tenantId: userData.tenantId?.id,
        customerId: userData.customerId?.id,
      });
    } else {
      console.log('❌ User endpoint failed:', userResponse.status);
    }

    // Step 4: Test token refresh
    console.log('\n4. Testing token refresh...');
    if (loginData.refreshToken) {
      const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: loginData.refreshToken,
        }),
      });

      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        console.log('✅ Token refresh successful');
        console.log('New token length:', refreshData.token?.length || 0);
      } else {
        console.log('❌ Token refresh failed:', refreshResponse.status);
      }
    } else {
      console.log('⚠️ No refresh token available');
    }

  } catch (error) {
    console.error('❌ Auth flow test failed:', error.message);
  }

  console.log('\n' + '='.repeat(50));
  console.log('Auth flow debugging completed');
}

// Run the debug
debugAuthFlow();