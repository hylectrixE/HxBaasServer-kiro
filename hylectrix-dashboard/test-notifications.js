/**
 * Test script for ThingsBoard notification endpoints
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.VITE_THINGSBOARD_API_URL || `${protocol}://${host}`;
};
const API_BASE_URL = getThingsBoardUrl();

// Test credentials - update these with valid credentials
const TEST_CREDENTIALS = {
  username: 'tenant@thingsboard.org',
  password: 'tenant'
};

async function testNotifications() {
  console.log('🔔 Testing ThingsBoard Notification Endpoints');
  console.log('='.repeat(50));

  try {
    // Step 1: Login to get JWT token
    console.log('1. Logging in...');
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
    const token = loginData.token;
    console.log('✅ Login successful');

    const authHeaders = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // Step 2: Test notification count endpoint
    console.log('\n2. Testing notification count endpoint...');
    const countResponse = await fetch(
      `${API_BASE_URL}/api/notifications/unread/count?deliveryMethod=WEB`,
      {
        method: 'GET',
        headers: authHeaders,
      }
    );

    console.log(`Status: ${countResponse.status}`);
    if (countResponse.ok) {
      const count = await countResponse.json();
      console.log(`✅ Unread count: ${count}`);
    } else {
      const errorText = await countResponse.text();
      console.log(`❌ Count endpoint failed: ${errorText}`);
    }

    // Step 3: Test notifications list endpoint
    console.log('\n3. Testing notifications list endpoint...');
    const notificationsResponse = await fetch(
      `${API_BASE_URL}/api/notifications?pageSize=10&page=0&deliveryMethod=WEB&sortProperty=createdTime&sortOrder=DESC`,
      {
        method: 'GET',
        headers: authHeaders,
      }
    );

    console.log(`Status: ${notificationsResponse.status}`);
    if (notificationsResponse.ok) {
      const notificationsData = await notificationsResponse.json();
      console.log(`✅ Notifications retrieved: ${notificationsData.data?.length || 0} items`);
      console.log(`Total elements: ${notificationsData.totalElements || 0}`);
      
      if (notificationsData.data && notificationsData.data.length > 0) {
        console.log('\nSample notification:');
        const sample = notificationsData.data[0];
        console.log(`- ID: ${sample.id?.id}`);
        console.log(`- Subject: ${sample.subject}`);
        console.log(`- Type: ${sample.type}`);
        console.log(`- Status: ${sample.status}`);
        console.log(`- Created: ${new Date(sample.createdTime).toISOString()}`);
      }
    } else {
      const errorText = await notificationsResponse.text();
      console.log(`❌ Notifications endpoint failed: ${errorText}`);
    }

    // Step 4: Test user info to check role
    console.log('\n4. Checking user role...');
    const userResponse = await fetch(`${API_BASE_URL}/api/auth/user`, {
      method: 'GET',
      headers: authHeaders,
    });

    if (userResponse.ok) {
      const userData = await userResponse.json();
      console.log(`✅ User: ${userData.email}`);
      console.log(`Authority: ${userData.authority}`);
      console.log(`Tenant: ${userData.tenantId?.id || 'N/A'}`);
    } else {
      console.log(`❌ User info failed: ${userResponse.status}`);
    }

    // Step 5: Test server time endpoint (basic connectivity)
    console.log('\n5. Testing server connectivity...');
    const timeResponse = await fetch(`${API_BASE_URL}/api/noauth/time`, {
      method: 'GET',
    });

    if (timeResponse.ok) {
      const serverTime = await timeResponse.json();
      console.log(`✅ Server time: ${new Date(serverTime).toISOString()}`);
    } else {
      console.log(`❌ Server time failed: ${timeResponse.status}`);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }

  console.log('\n' + '='.repeat(50));
  console.log('Test completed');
}

// Run the test
testNotifications();