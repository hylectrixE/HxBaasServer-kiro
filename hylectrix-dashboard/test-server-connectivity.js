/**
 * Test ThingsBoard server connectivity without using non-existent endpoints
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.VITE_THINGSBOARD_API_URL || `${protocol}://${host}`;
};
const API_BASE_URL = getThingsBoardUrl();

async function testServerConnectivity() {
  console.log('🔍 Testing ThingsBoard Server Connectivity');
  console.log('='.repeat(50));

  try {
    // Test 1: Basic server connectivity using login endpoint
    console.log('1. Testing basic server connectivity...');
    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test', password: 'test' })
    });

    console.log(`Status: ${loginResponse.status}`);
    if (loginResponse.status === 401) {
      console.log('✅ Server is accessible (login endpoint responding correctly)');
    } else if (loginResponse.status === 200) {
      console.log('⚠️ Test credentials worked (unexpected but server is working)');
    } else {
      console.log(`⚠️ Unexpected response: ${loginResponse.status}`);
    }

    // Test 2: Check if there are any public endpoints
    console.log('\n2. Testing public endpoints...');
    const publicEndpoints = [
      '/api/noauth/userPasswordPolicy',
      '/api/noauth/oauth2Clients'
    ];

    for (const endpoint of publicEndpoints) {
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        console.log(`${endpoint}: ${response.status}`);
        if (response.status !== 404) {
          console.log(`✅ Public endpoint ${endpoint} is available`);
          break;
        }
      } catch (error) {
        console.log(`${endpoint}: Error - ${error.message}`);
      }
    }

    console.log('\n✅ Server connectivity test completed');
    console.log('The /api/noauth/time endpoint does not exist in ThingsBoard API');
    console.log('Use /api/auth/login for basic connectivity testing instead');

  } catch (error) {
    console.error('❌ Server connectivity test failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('- Ensure ThingsBoard is running on', API_BASE_URL);
    console.log('- Check firewall and network settings');
    console.log('- Verify CORS configuration in ThingsBoard');
  }
}

testServerConnectivity();