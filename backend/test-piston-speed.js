/**
 * Test Piston execution speed
 */

const axios = require('axios');

const testCode = `
def merge_arrays(nums1, nums2):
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
    return merged

import sys
input_data = sys.stdin.read().strip()
parts = input_data.split('], [')
nums1 = eval(parts[0] + ']')
nums2 = eval('[' + parts[1])
print(merge_arrays(nums1, nums2))
`;

async function testPiston() {
  console.log('🧪 Testing Piston API directly...\n');
  
  const startTime = Date.now();
  
  try {
    const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
      language: 'python',
      version: '3.10.0',
      files: [{
        name: 'main.py',
        content: testCode
      }],
      stdin: '[1,2,3], [2,5,6]',
      compile_timeout: 10000,
      run_timeout: 3000
    }, {
      timeout: 15000
    });

    const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('✅ Piston Response:');
    console.log('Time taken:', executionTime, 'seconds');
    console.log('Output:', response.data.run.stdout);
    console.log('Stderr:', response.data.run.stderr || 'none');
    console.log('Exit code:', response.data.run.code);
    
    if (response.data.compile) {
      console.log('Compile output:', response.data.compile.output);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

async function testBackend() {
  console.log('\n🧪 Testing your backend...\n');
  
  const startTime = Date.now();
  
  try {
    // You'll need to get a valid token first
    const response = await axios.post('http://localhost:4000/api/execute', {
      code: testCode,
      language: 'python',
      input: '[1,2,3], [2,5,6]'
    }, {
      timeout: 30000
    });

    const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('✅ Backend Response:');
    console.log('Time taken:', executionTime, 'seconds');
    console.log('Output:', response.data.stdout);
    console.log('Status:', response.data.status);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

// Run tests
(async () => {
  await testPiston();
  // await testBackend(); // Uncomment if you have auth token
})();
