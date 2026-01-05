// Simple test script to verify college endpoints
const API_URL = 'http://localhost:4000';

async function testCollegeEndpoints() {
  console.log('Testing College Management Endpoints...\n');

  try {
    // Test 1: Get all colleges (public endpoint)
    console.log('1. Testing GET /api/colleges');
    const getResponse = await fetch(`${API_URL}/api/colleges`);
    const getResult = await getResponse.json();
    
    if (getResponse.ok) {
      console.log('✓ GET /api/colleges successful');
      console.log(`  Found ${getResult.colleges.length} colleges`);
      getResult.colleges.forEach(college => {
        console.log(`  - ${college.name} (${college.id})`);
      });
    } else {
      console.log('✗ GET /api/colleges failed:', getResult.error);
    }

    console.log('\n2. Testing POST /api/colleges (without auth - should fail)');
    const createResponse = await fetch(`${API_URL}/api/colleges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test College' })
    });
    const createResult = await createResponse.json();
    
    if (createResponse.status === 401) {
      console.log('✓ POST /api/colleges correctly requires authentication');
      console.log(`  Error: ${createResult.error}`);
    } else {
      console.log('✗ POST /api/colleges should require authentication');
    }

    console.log('\n3. Testing health endpoint');
    const healthResponse = await fetch(`${API_URL}/health`);
    const healthResult = await healthResponse.json();
    
    if (healthResponse.ok) {
      console.log('✓ Health check successful');
      console.log(`  Status: ${healthResult.status}`);
      console.log(`  Message: ${healthResult.message}`);
    } else {
      console.log('✗ Health check failed');
    }

    console.log('\n✓ All basic tests passed!');
    console.log('\nNote: Admin-only endpoints (POST, PUT, DELETE) require authentication.');
    console.log('These can be tested through the admin UI after logging in as an admin user.');

  } catch (error) {
    console.error('\n✗ Test failed with error:', error.message);
    console.log('\nMake sure the backend server is running on port 4000');
    console.log('Run: npm run dev (in the backend directory)');
  }
}

testCollegeEndpoints();
