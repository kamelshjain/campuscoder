/**
 * Test output normalization
 */

function normalizeOutput(output) {
  let normalized = output
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .trim();
  
  // Remove spaces after commas in arrays/lists
  normalized = normalized.replace(/,\s+/g, ',');
  
  // Remove spaces around brackets
  normalized = normalized.replace(/\[\s+/g, '[').replace(/\s+\]/g, ']');
  
  return normalized;
}

// Test cases
const testCases = [
  {
    actual: '[1, 2, 2, 3, 5, 6]',
    expected: '[1,2,2,3,5,6]',
    description: 'Array with spaces after commas'
  },
  {
    actual: '[1, 2]',
    expected: '[1,2]',
    description: 'Simple array'
  },
  {
    actual: '[ 1, 2, 3 ]',
    expected: '[1,2,3]',
    description: 'Array with spaces around brackets'
  },
  {
    actual: '[1,2,3]',
    expected: '[1,2,3]',
    description: 'Already normalized'
  }
];

console.log('🧪 Testing Output Normalization\n');

testCases.forEach((test, index) => {
  const normalizedActual = normalizeOutput(test.actual);
  const normalizedExpected = normalizeOutput(test.expected);
  const passed = normalizedActual === normalizedExpected;
  
  console.log(`Test ${index + 1}: ${test.description}`);
  console.log(`  Actual:    "${test.actual}"`);
  console.log(`  Expected:  "${test.expected}"`);
  console.log(`  Normalized Actual:   "${normalizedActual}"`);
  console.log(`  Normalized Expected: "${normalizedExpected}"`);
  console.log(`  Result: ${passed ? '✅ PASS' : '❌ FAIL'}`);
  console.log('');
});
