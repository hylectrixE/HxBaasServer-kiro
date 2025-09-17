#!/usr/bin/env node

/**
 * Test script for direct ThingsBoard API connection
 * Run with: node test-direct-api.js
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.THINGSBOARD_URL || `${protocol}://${host}`;
};
const THINGSBOARD_URL = getThingsBoardUrl();
const TEST_USERNAME = process.env.TB_USERNAME || 'tenant@thingsboard.org';
const TEST_PASSWORD = process.env.TB_PASSWORD || 'tenant';

async function testDirectAPI() {
  console.log('🔍 Testing direct ThingsBoard API connection...');
  console.log(`📍 ThingsBoard URL: ${THINGSBOARD_URL}`);
  
  try {
    // Test 1: Check if ThingsBoard is running
    console.log('\n1️⃣ Testing ThingsBoard server availability...');
    
    // Check if ThingsBoard server is accessible
    console.log(`   Testing server at: ${THINGSBOARD_URL}`);
    const healthResponse = await fetch(`${THINGSBOARD_URL}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`   Server response status: ${healthResponse.status}`);
    
    if (healthResponse.ok) {
      console.log('✅ ThingsBoard server is running and accessible');
    } else {
      throw new Error(`Server not responding properly: ${healthResponse.status}`);
    }

    // Test 2: Test authentication
    console.log('\n2️⃣ Testing authentication...');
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
      const errorText = await loginResponse.text();
      throw new Error(`Authentication failed: ${loginResponse.status} - ${errorText}`);
    }

    const authData = await loginResponse.json();
    console.log('✅ Authentication successful');
    console.log(`🔑 Token received: ${authData.token ? 'Yes' : 'No'}`);
    console.log(`🔄 Refresh token: ${authData.refreshToken ? 'Yes' : 'No'}`);

    // Test 3: Get user information
    console.log('\n3️⃣ Testing user information endpoint...');
    const userResponse = await fetch(`${THINGSBOARD_URL}/api/auth/user`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authData.token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!userResponse.ok) {
      throw new Error(`User info failed: ${userResponse.status}`);
    }

    const userData = await userResponse.json();
    console.log('✅ User information retrieved');
    console.log(`👤 User: ${userData.email}`);
    console.log(`🏢 Authority: ${userData.authority}`);
    console.log(`🏠 Tenant ID: ${userData.tenantId?.id || 'N/A'}`);
    console.log(`👥 Customer ID: ${userData.customerId?.id || 'N/A'}`);

    // Test 4: Test dashboard endpoint
    console.log('\n4️⃣ Testing dashboard endpoint...');
    const dashboardResponse = await fetch(`${THINGSBOARD_URL}/api/tenant/dashboards?pageSize=10&page=0`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authData.token}`,
        'Content-Type': 'application/json',
      },
    });

    if (dashboardResponse.ok) {
      const dashboardData = await dashboardResponse.json();
      console.log('✅ Dashboard endpoint accessible');
      console.log(`📊 Total dashboards: ${dashboardData.totalElements || 0}`);
      
      if (dashboardData.data && dashboardData.data.length > 0) {
        console.log(`📋 First dashboard: ${dashboardData.data[0].title}`);
        console.log(`🔗 Dashboard ID: ${dashboardData.data[0].id.id}`);
        
        // Test dashboard embedding URL
        const embedUrl = `${THINGSBOARD_URL}/dashboard/${dashboardData.data[0].id.id}?accessToken=${authData.token}`;
        console.log(`🎯 Embed URL: ${embedUrl}`);
      }
    } else {
      console.log(`⚠️ Dashboard endpoint returned: ${dashboardResponse.status}`);
      
      // Try customer dashboard endpoint if tenant fails
      if (userData.customerId) {
        console.log('🔄 Trying customer dashboard endpoint...');
        const customerDashboardResponse = await fetch(
          `${THINGSBOARD_URL}/api/customer/${userData.customerId.id}/dashboards?pageSize=10&page=0`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${authData.token}`,
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (customerDashboardResponse.ok) {
          const customerDashboardData = await customerDashboardResponse.json();
          console.log('✅ Customer dashboard endpoint accessible');
          console.log(`📊 Customer dashboards: ${customerDashboardData.totalElements || 0}`);
        }
      }
    }

    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📝 Configuration for .env.local:');
    console.log(`VITE_THINGSBOARD_URL=${THINGSBOARD_URL}`);
    console.log(`VITE_THINGSBOARD_API_URL=${THINGSBOARD_URL}`);
    console.log(`VITE_API_BASE_URL=${THINGSBOARD_URL}/api`);
    console.log('VITE_USE_DIRECT_CONNECTION=true');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Ensure ThingsBoard is running on the specified URL');
    console.log('2. Check username and password credentials');
    console.log('3. Verify CORS settings in ThingsBoard configuration');
    console.log('4. Check network connectivity');
    process.exit(1);
  }
}

// Run the test
testDirectAPI().catch(console.error);