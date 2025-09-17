#!/usr/bin/env node

/**
 * Test script for asset creation functionality
 */

const getThingsBoardUrl = () => {
  const host = process.env.VITE_THINGSBOARD_HOST || 'localhost:8080';
  const protocol = host.includes('demo.thingsboard.io') ? 'https' : 'http';
  return process.env.THINGSBOARD_URL || `${protocol}://${host}`;
};
const THINGSBOARD_URL = getThingsBoardUrl();
const TEST_USERNAME = process.env.TB_USERNAME || 'tenant@thingsboard.org';
const TEST_PASSWORD = process.env.TB_PASSWORD || 'tenant';

async function testAssetCreation() {
  console.log('🔍 Testing Asset Creation functionality...');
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

    // Test asset types endpoint
    console.log('\n2️⃣ Testing asset types...');
    const typesResponse = await fetch(`${THINGSBOARD_URL}/api/asset/types`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    let availableTypes = [];
    if (typesResponse.ok) {
      const typesData = await typesResponse.json();
      availableTypes = typesData.length > 0 ? typesData : ['Building', 'Equipment', 'Vehicle'];
      console.log('✅ Asset types available:', availableTypes);
    } else {
      availableTypes = ['Building', 'Equipment', 'Vehicle'];
      console.log('⚠️  Using default asset types:', availableTypes);
    }

    // Test creating a new asset
    console.log('\n3️⃣ Testing asset creation...');
    const testAsset = {
      name: `Test Asset ${Date.now()}`,
      type: availableTypes[0] || 'Building',
      label: 'Test Asset Label',
      additionalInfo: {
        description: 'This is a test asset created by the test script'
      }
    };

    console.log('   Creating asset:', testAsset);

    const createResponse = await fetch(`${THINGSBOARD_URL}/api/asset`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testAsset),
    });

    console.log(`   Create response status: ${createResponse.status}`);

    if (createResponse.ok) {
      const createdAsset = await createResponse.json();
      console.log('✅ Asset created successfully');
      console.log('   Asset ID:', createdAsset.id.id);
      console.log('   Asset Name:', createdAsset.name);
      console.log('   Asset Type:', createdAsset.type);

      // Test retrieving the created asset
      console.log('\n4️⃣ Testing asset retrieval...');
      const getResponse = await fetch(`${THINGSBOARD_URL}/api/asset/${createdAsset.id.id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (getResponse.ok) {
        const retrievedAsset = await getResponse.json();
        console.log('✅ Asset retrieved successfully');
        console.log('   Retrieved asset matches created asset:', 
          retrievedAsset.name === createdAsset.name && 
          retrievedAsset.type === createdAsset.type
        );
      } else {
        console.log('❌ Failed to retrieve asset');
      }

      // Test listing assets
      console.log('\n5️⃣ Testing asset listing...');
      const listResponse = await fetch(`${THINGSBOARD_URL}/api/tenant/assets?pageSize=10&page=0`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (listResponse.ok) {
        const listData = await listResponse.json();
        console.log('✅ Asset listing successful');
        console.log(`   Total assets: ${listData.totalElements}`);
        console.log(`   Assets in current page: ${listData.data.length}`);
        
        const foundAsset = listData.data.find(asset => asset.id.id === createdAsset.id.id);
        console.log('   Created asset found in list:', !!foundAsset);
      } else {
        console.log('❌ Failed to list assets');
      }

      // Clean up - delete the test asset
      console.log('\n6️⃣ Cleaning up test asset...');
      const deleteResponse = await fetch(`${THINGSBOARD_URL}/api/asset/${createdAsset.id.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (deleteResponse.ok) {
        console.log('✅ Test asset deleted successfully');
      } else {
        console.log('⚠️  Failed to delete test asset (manual cleanup may be needed)');
      }

    } else {
      const errorText = await createResponse.text();
      console.log(`❌ Asset creation failed: ${errorText}`);
    }

    console.log('\n🎉 Asset creation test completed!');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Ensure ThingsBoard is running and accessible');
    console.log('2. Check authentication credentials');
    console.log('3. Verify user has asset creation permissions');
    process.exit(1);
  }
}

// Run the test
testAssetCreation().catch(console.error);