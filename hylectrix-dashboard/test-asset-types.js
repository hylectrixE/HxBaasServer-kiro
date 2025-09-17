#!/usr/bin/env node

/**
 * Test script for asset types API endpoint
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.THINGSBOARD_URL || `${protocol}://${host}`;
};
const THINGSBOARD_URL = getThingsBoardUrl();
const TEST_USERNAME = process.env.TB_USERNAME || 'tenant@thingsboard.org';
const TEST_PASSWORD = process.env.TB_PASSWORD || 'tenant';

async function testAssetTypesAPI() {
  console.log('🔍 Testing Asset Types API endpoints...');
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

    // Test the asset types endpoint
    console.log('\n2️⃣ Testing /api/asset/types endpoint...');
    const assetTypesResponse = await fetch(`${THINGSBOARD_URL}/api/asset/types`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`   Status: ${assetTypesResponse.status}`);
    
    if (assetTypesResponse.ok) {
      const assetTypesData = await assetTypesResponse.json();
      console.log('✅ Asset types endpoint working');
      console.log(`   Response type: ${Array.isArray(assetTypesData) ? 'Array' : typeof assetTypesData}`);
      console.log(`   Number of types: ${assetTypesData.length}`);
      
      if (assetTypesData.length > 0) {
        console.log('   First type structure:', JSON.stringify(assetTypesData[0], null, 2));
        
        // Check if it's objects or strings
        if (typeof assetTypesData[0] === 'string') {
          console.log('   ✅ Response contains strings (ready to use)');
          console.log('   Asset types:', assetTypesData);
        } else if (assetTypesData[0] && typeof assetTypesData[0] === 'object') {
          console.log('   ⚠️  Response contains objects (need to extract values)');
          
          // Try to extract meaningful values
          const extractedTypes = assetTypesData.map(item => {
            if (item.type) return item.type;
            if (item.name) return item.name;
            return String(item);
          });
          
          console.log('   Extracted types:', extractedTypes);
        }
      } else {
        console.log('   ⚠️  No asset types found');
      }
    } else {
      const errorText = await assetTypesResponse.text();
      console.log(`❌ Asset types endpoint failed: ${errorText}`);
    }

    // Test if there are any assets to see their types
    console.log('\n3️⃣ Testing /api/tenant/assets endpoint to see existing asset types...');
    const assetsResponse = await fetch(`${THINGSBOARD_URL}/api/tenant/assets?pageSize=10&page=0`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`   Status: ${assetsResponse.status}`);
    
    if (assetsResponse.ok) {
      const assetsData = await assetsResponse.json();
      console.log('✅ Assets endpoint working');
      console.log(`   Total assets: ${assetsData.totalElements || 0}`);
      
      if (assetsData.data && assetsData.data.length > 0) {
        console.log('   First asset structure:', JSON.stringify(assetsData.data[0], null, 2));
        
        // Extract unique asset types from existing assets
        const existingTypes = [...new Set(assetsData.data.map(asset => asset.type).filter(Boolean))];
        console.log('   Existing asset types from assets:', existingTypes);
      }
    } else {
      const errorText = await assetsResponse.text();
      console.log(`❌ Assets endpoint failed: ${errorText}`);
    }

    console.log('\n🎉 Asset types API test completed!');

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
testAssetTypesAPI().catch(console.error);