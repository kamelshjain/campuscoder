require('dotenv').config();
const axios = require('axios');

async function testCodeExecution() {
  console.log('🧪 Testing Code Execution System\n');
  console.log('='.repeat(60));

  const BACKEND_URL = 'http://localhost:4000';
  
  // Test cases for different languages
  const testCases = [
    {
      name: 'Java - Hello World',
      language: 'java',
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}`,
      stdin: '',
      expectedOutput: 'Hello from Java!'
    },
    {
      name: 'Python - Simple Math',
      language: 'python',
      code: `x = 5
y = 10
print(x + y)`,
      stdin: '',
      expectedOutput: '15'
    },
    {
      name: 'JavaScript - Array Sum',
      language: 'javascript',
      code: `const arr = [1, 2, 3, 4, 5];
const sum = arr.reduce((a, b) => a + b, 0);
console.log(sum);`,
      stdin: '',
      expectedOutput: '15'
    },
    {
      name: 'C++ - Hello World',
      language: 'cpp',
      code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from C++!" << endl;
    return 0;
}`,
      stdin: '',
      expectedOutput: 'Hello from C++!'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of testCases) {
    try {
      console.log(`\n📝 Testing: ${test.name}`);
      console.log('─'.repeat(60));
      
      const response = await axios.post(
        `${BACKEND_URL}/api/execute`,
        {
          code: test.code,
          language: test.language,
          stdin: test.stdin
        },
        {
          timeout: 15000 // 15 second timeout
        }
      );

      const output = response.data.stdout?.trim() || '';
      const expected = test.expectedOutput.trim();
      
      if (output === expected) {
        console.log('✅ PASSED');
        console.log(`   Output: "${output}"`);
        passed++;
      } else {
        console.log('❌ FAILED');
        console.log(`   Expected: "${expected}"`);
        console.log(`   Got: "${output}"`);
        if (response.data.stderr) {
          console.log(`   Error: ${response.data.stderr}`);
        }
        failed++;
      }
      
    } catch (error) {
      console.log('❌ ERROR');
      if (error.response) {
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Message: ${error.response.data?.error || error.message}`);
      } else if (error.code === 'ECONNREFUSED') {
        console.log('   Backend is not running!');
        console.log('   Start it with: cd backend && npm run dev');
      } else {
        console.log(`   Error: ${error.message}`);
      }
      failed++;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Summary\n');
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  
  if (passed === testCases.length) {
    console.log('\n🎉 All tests passed! Code execution is working perfectly!\n');
  } else if (passed > 0) {
    console.log('\n⚠️  Some tests failed. Check the errors above.\n');
  } else {
    console.log('\n❌ All tests failed. Code execution system needs attention.\n');
  }

  // Check Judge0 configuration
  console.log('🔍 Checking Judge0 Configuration\n');
  console.log(`JUDGE0_API_URL: ${process.env.JUDGE0_API_URL || 'NOT SET'}`);
  console.log(`JUDGE0_API_KEY: ${process.env.JUDGE0_API_KEY ? 'Configured' : 'NOT SET'}`);
  console.log('');
}

testCodeExecution();
