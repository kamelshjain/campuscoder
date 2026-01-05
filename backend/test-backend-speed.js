/**
 * Test backend execution speed with authentication
 */

const axios = require('axios');

// Test with a simple Python code
const testCode = `
def merge(nums1, nums2):
    i = j = 0
    merged = []
    while i < len(nums1) and j < len(nums2):
        if nums1[i] <= nums2[j]:
            merged.append(nums1[i])
            i += 1
        else:
            merged.append(nums2[j])
            j += 1
    merged.extend(nums1[i:])
    merged.extend(nums2[j:])
    print(merged)

merge([1,2,3], [2,5,6])
`;

async function testBackendSpeed() {
  console.log('🧪 Testing backend execution speed...\n');
  
  try {
    // First, login to get token
    console.log('1. Logging in...');
    const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'student@test.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Logged in successfully\n');
    
    // Get a test ID (you'll need to have a test created)
    console.log('2. Testing code execution...');
    const startTime = Date.now();
    
    const response = await axios.post(
      'http://localhost:4000/api/tests/1/run-custom',
      {
        code: testCode,
        language: 'python',
        input: ''
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );
    
    const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('✅ Execution completed!');
    console.log('Time taken:', executionTime, 'seconds');
    console.log('Output:', response.data.output);
    console.log('Status:', response.data.status);
    console.log('Execution time from backend:', response.data.executionTime, 'seconds');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testBackendSpeed();
