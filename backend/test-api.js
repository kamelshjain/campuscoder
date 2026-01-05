// Quick test script to check if the API is working
const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:4000/health');
    const healthData = await healthResponse.json();
    console.log('Health check:', healthData);
    
    console.log('\nTesting /api/tests endpoint (should fail without auth)...');
    const testResponse = await fetch('http://localhost:4000/api/tests/123');
    const testData = await testResponse.json();
    console.log('Status:', testResponse.status);
    console.log('Response:', testData);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPI();
