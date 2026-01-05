/**
 * Test wrapper code generation
 */

const axios = require('axios');

// User's exact code (only returns, doesn't print)
const userCode = `def merge(nums1, nums2):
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
    return merged`;

async function testWrapper() {
  console.log('🧪 Testing wrapper code with Piston...\n');
  console.log('User Code:');
  console.log(userCode);
  console.log('\n---\n');
  
  // The wrapper will be added automatically by pistonService
  const wrappedCode = `${userCode}

# Auto-generated wrapper
import sys
if __name__ == '__main__':
    input_data = sys.stdin.read().strip()
    if input_data:
        # Try to evaluate input as Python literal
        try:
            import ast
            # Handle multiple arguments separated by comma
            if ', ' in input_data:
                args = [ast.literal_eval(arg.strip()) for arg in input_data.split(', ')]
                result = merge(*args)
            else:
                arg = ast.literal_eval(input_data)
                result = merge(arg)
            print(result)
        except:
            # If evaluation fails, pass as string
            result = merge(input_data)
            print(result)
`;

  console.log('Wrapped Code:');
  console.log(wrappedCode);
  console.log('\n---\n');
  
  const startTime = Date.now();
  
  try {
    const response = await axios.post('https://emkc.org/api/v2/piston/execute', {
      language: 'python',
      version: '3.10.0',
      files: [{
        name: 'main.py',
        content: wrappedCode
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

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testWrapper();
