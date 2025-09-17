#!/usr/bin/env node

/**
 * Test script for device types API endpoint
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.THINGSBOARD_URL || `${protocol}://${host}`;
};
const THINGSBOARD_URL = getThingsBoardUrl();
const TEST_USERNAME = process.env.TB_USERNAME || 'tenant@thingsboard.org';
const TEST_PASSWORD = process.env.TB_PASSWORD || 'tenant';

async function testDeviceTypesAPI() {
  console.log('🔍 Testing Device Types API endpoints...');
  console.log(`📍 ThingsBoard URL: ${THINGSBOARD_URL}`);
  
  try {
    // First, authenticate to get a token
    console.log('\n1️⃣ Authenticating...');
    const loginResponse = await fetch(`${THINGSBOARD_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: TEST_USERNAME,
        password: TEST_PASSWORD,
      }),
    });

    if (!loginResponse.ok) {
      throw new Error(`Authentication failed: ${loginResponse.status}`);
    }

    const authData = await loginResponse.json();
    const token = authData.token;
    console.log('✅ Authentication successful');

    // Test the new device profile names endpoint
    console.log('\n2️⃣ Testing /api/deviceProfile/names endpoint...');
    const profileNamesResponse = await fetch(`${THINGSBOARD_URL}/api/deviceProfile/names`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`   Status: ${profileNamesResponse.status}`);
    
    if (profileNamesResponse.ok) {
      const profileNamesData = await profileNamesResponse.json();
      console.log('✅ Device profile names endpoint working');
      console.log(`   Response type: ${Array.isArray(profileNamesData) ? 'Array' : typeof profileNamesData}`);
      console.log(`   Number of profiles: ${profileNamesData.length}`);
      
      if (profileNamesData.length > 0) {
        console.log('   First profile structure:', JSON.stringify(profileNamesData[0], null, 2));
        
        // Extract names
        const names = profileNamesData.map(profile => {
          if (typeof profile === 'string') {
            return profile;
          } else if (profile && profile.name) {
            return profile.name;
          } else {
            return String(profile);
          }
        });
        
        console.log('   Extracted names:', names);
      }
    } else {
      const errorText = await profileNamesResponse.text();
      console.log(`❌ Device profile names endpoint failed: ${errorText}`);
    }

    // Test the deprecated device types endpoint
    console.log('\n3️⃣ Testing deprecated /api/device/types endpoint...');
    const deviceTypesResponse = await fetch(`${THINGSBOARD_URL}/api/device/types`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`   Status: ${deviceTypesResponse.status}`);
    
    if (deviceTypesResponse.ok) {
      const deviceTypesData = await deviceTypesResponse.json();
      console.log('✅ Deprecated device types endpoint working');
      console.log(`   Response type: ${Array.isArray(deviceTypesData) ? 'Array' : typeof deviceTypesData}`);
      console.log(`   Number of types: ${deviceTypesData.length}`);
      
      if (deviceTypesData.length > 0) {
        console.log('   First type structure:', JSON.stringify(deviceTypesData[0], null, 2));
      }
    } else {
      const errorText = await deviceTypesResponse.text();
      console.log(`❌ Deprecated device types endpoint failed: ${errorText}`);
    }

    console.log('\n🎉 Device types API test completed!');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Ensure ThingsBoard is running and accessible');
    console.log('2. Check authentication credentials');
    console.log('3. Verify API endpoints are available');
    process.exit(1);
  }
}

// Run the test
testDeviceTypesAPI().catch(console.error);