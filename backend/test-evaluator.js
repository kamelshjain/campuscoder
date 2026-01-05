/**
 * Test script for TestEvaluator service
 * Run with: node test-evaluator.js
 */

const { TestEvaluator } = require('./dist/services/testEvaluator');

const testEvaluator = new TestEvaluator();

// Test cases
const testCases = [
  {
    input: '5',
    expected_output: '10'
  },
  {
    input: '0',
    expected_output: '0'
  },
  {
    input: '-3',
    expected_output: '-6'
  }
];

async function runTests() {
  console.log('=== Testing TestEvaluator Service ===\n');

  // Test 1: Correct Python code
  console.log('Test 1: Correct Python code');
  try {
    const result1 = await testEvaluator.evaluateCode(
      'print(int(input()) * 2)',
      'python',
      testCases
    );
    console.log('✓ Score:', result1.score);
    console.log('✓ Passed:', result1.passedTests, '/', result1.totalTests);
    console.log('✓ All Passed:', result1.allPassed);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
  console.log('');

  // Test 2: Incorrect Python code
  console.log('Test 2: Incorrect Python code');
  try {
    const result2 = await testEvaluator.evaluateCode(
      'print(int(input()) + 1)',
      'python',
      testCases
    );
    console.log('✓ Score:', result2.score);
    console.log('✓ Passed:', result2.passedTests, '/', result2.totalTests);
    console.log('✓ All Passed:', result2.allPassed);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
  console.log('');

  // Test 3: Correct JavaScript code
  console.log('Test 3: Correct JavaScript code');
  try {
    const result3 = await testEvaluator.evaluateCode(
      'const input = require("fs").readFileSync(0, "utf-8").trim();\nconsole.log(parseInt(input) * 2);',
      'javascript',
      testCases
    );
    console.log('✓ Score:', result3.score);
    console.log('✓ Passed:', result3.passedTests, '/', result3.totalTests);
    console.log('✓ All Passed:', result3.allPassed);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
  console.log('');

  // Test 4: Syntax error
  console.log('Test 4: Code with syntax error');
  try {
    const result4 = await testEvaluator.evaluateCode(
      'print(int(input()) * 2',
      'python',
      testCases
    );
    console.log('✓ Score:', result4.score);
    console.log('✓ Execution Error:', result4.executionError || 'None');
    console.log('✓ Test Results:', result4.testResults.length);
  } catch (error) {
    console.error('✗ Error:', error.message);
  }
  console.log('');

  // Test 5: Validate test cases
  console.log('Test 5: Validate test cases');
  const validation1 = testEvaluator.validateTestCases(testCases);
  console.log('✓ Valid test cases:', validation1.valid);
  console.log('✓ Errors:', validation1.errors.length);

  const invalidTestCases = [
    { input: '5' }, // Missing expected_output
    { expected_output: '10' } // Missing input
  ];
  const validation2 = testEvaluator.validateTestCases(invalidTestCases);
  console.log('✓ Invalid test cases detected:', !validation2.valid);
  console.log('✓ Errors:', validation2.errors);
  console.log('');

  // Test 6: Get feedback
  console.log('Test 6: Get feedback for test results');
  const passedResult = {
    passed: true,
    input: '5',
    expected: '10',
    actual: '10'
  };
  const failedResult = {
    passed: false,
    input: '5',
    expected: '10',
    actual: '11'
  };
  console.log('✓ Passed feedback:', testEvaluator.getTestFeedback(passedResult));
  console.log('✓ Failed feedback:', testEvaluator.getTestFeedback(failedResult));
  console.log('');

  // Test 7: Calculate partial credit
  console.log('Test 7: Calculate partial credit');
  const mockResults = [
    { passed: true, input: '5', expected: '10', actual: '10' },
    { passed: true, input: '0', expected: '0', actual: '0' },
    { passed: false, input: '-3', expected: '-6', actual: '-5' }
  ];
  const credit = testEvaluator.calculatePartialCredit(mockResults, 100);
  console.log('✓ Score:', credit.score);
  console.log('✓ Breakdown:', credit.breakdown);
  console.log('');

  // Test 8: Compare outputs
  console.log('Test 8: Compare outputs with whitespace');
  const compare1 = testEvaluator.compareOutputs('10', '10');
  const compare2 = testEvaluator.compareOutputs('10  \n', '10');
  const compare3 = testEvaluator.compareOutputs('10', '11');
  console.log('✓ Exact match:', compare1);
  console.log('✓ Whitespace match:', compare2);
  console.log('✓ Different values:', compare3);
  console.log('');

  console.log('=== All Tests Complete ===');
}

// Run tests
runTests().catch(console.error);
