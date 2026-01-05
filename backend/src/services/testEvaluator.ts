import { pistonService } from './pistonService';

export interface TestCase {
  input: string;
  expected_output: string;
}

export interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
  executionTime?: string;
  memory?: number;
}

export interface EvaluationResult {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  score: number;
  allPassed: boolean;
  testResults: TestResult[];
  executionError?: string;
}

/**
 * Test Evaluator Service
 * Handles code execution and evaluation against test cases
 */
export class TestEvaluator {
  /**
   * Evaluate code against test cases and calculate score
   * @param code - Student's code submission
   * @param language - Programming language
   * @param testCases - Array of test cases with input/expected output
   * @returns Evaluation result with score and detailed test results
   */
  async evaluateCode(
    code: string,
    language: string,
    testCases: TestCase[]
  ): Promise<EvaluationResult> {
    try {
      // Validate inputs
      if (!code || !code.trim()) {
        return this.createErrorResult('Code cannot be empty', testCases.length);
      }

      if (!testCases || testCases.length === 0) {
        return this.createErrorResult('No test cases provided', 0);
      }

      // Run all test cases using Piston (much faster!)
      const testResults = await pistonService.runTestCases(code, language, testCases);

      // Calculate statistics
      const passedTests = testResults.filter(r => r.passed).length;
      const failedTests = testResults.length - passedTests;
      const score = this.calculateScore(passedTests, testResults.length);
      const allPassed = passedTests === testResults.length;

      return {
        totalTests: testResults.length,
        passedTests,
        failedTests,
        score,
        allPassed,
        testResults
      };
    } catch (error) {
      console.error('Error evaluating code:', error);
      return this.createErrorResult(
        error instanceof Error ? error.message : 'Unknown evaluation error',
        testCases.length
      );
    }
  }

  /**
   * Calculate score based on passed tests
   * @param passedTests - Number of tests passed
   * @param totalTests - Total number of tests
   * @returns Score as percentage (0-100)
   */
  private calculateScore(passedTests: number, totalTests: number): number {
    if (totalTests === 0) return 0;
    return Math.round((passedTests / totalTests) * 100);
  }

  /**
   * Create error result when evaluation fails
   */
  private createErrorResult(errorMessage: string, totalTests: number): EvaluationResult {
    return {
      totalTests,
      passedTests: 0,
      failedTests: totalTests,
      score: 0,
      allPassed: false,
      testResults: [],
      executionError: errorMessage
    };
  }

  /**
   * Compare two outputs with flexible matching
   * Handles whitespace differences and common output variations
   */
  compareOutputs(actual: string, expected: string): boolean {
    // Normalize outputs
    const normalizedActual = this.normalizeOutput(actual);
    const normalizedExpected = this.normalizeOutput(expected);

    return normalizedActual === normalizedExpected;
  }

  /**
   * Normalize output for comparison
   * - Trim whitespace
   * - Normalize line endings
   * - Remove trailing whitespace from each line
   * - Handle array/list formatting differences
   */
  private normalizeOutput(output: string): string {
    let normalized = output
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n')
      .trim();
    
    // Remove spaces after commas in arrays/lists for flexible matching
    // [1, 2, 3] becomes [1,2,3]
    normalized = normalized.replace(/,\s+/g, ',');
    
    // Remove spaces around brackets
    // [ 1,2,3 ] becomes [1,2,3]
    normalized = normalized.replace(/\[\s+/g, '[').replace(/\s+\]/g, ']');
    
    return normalized;
  }

  /**
   * Evaluate a single test case
   * Useful for quick testing or debugging
   */
  async evaluateSingleTest(
    code: string,
    language: string,
    input: string,
    expectedOutput: string
  ): Promise<TestResult> {
    try {
      const result = await pistonService.executeCode(code, language, input);
      
      const actualOutput = result.stdout.trim();
      const expected = expectedOutput.trim();
      const passed = this.compareOutputs(actualOutput, expected);

      return {
        passed,
        input,
        expected,
        actual: actualOutput,
        error: result.stderr || (result.status !== 'Accepted' ? result.status : undefined),
        executionTime: result.time,
        memory: result.memory
      };
    } catch (error) {
      return {
        passed: false,
        input,
        expected: expectedOutput,
        actual: '',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Validate test cases format
   * Ensures test cases have required fields
   */
  validateTestCases(testCases: any[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!Array.isArray(testCases)) {
      errors.push('Test cases must be an array');
      return { valid: false, errors };
    }

    if (testCases.length === 0) {
      errors.push('At least one test case is required');
      return { valid: false, errors };
    }

    testCases.forEach((testCase, index) => {
      if (!testCase.input && testCase.input !== '') {
        errors.push(`Test case ${index + 1}: 'input' field is required`);
      }
      if (!testCase.expected_output && testCase.expected_output !== '') {
        errors.push(`Test case ${index + 1}: 'expected_output' field is required`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get detailed feedback for failed tests
   * Provides helpful information about why tests failed
   */
  getTestFeedback(testResult: TestResult): string {
    if (testResult.passed) {
      return 'Test passed successfully';
    }

    if (testResult.error) {
      return `Error: ${testResult.error}`;
    }

    // Check for common issues
    if (!testResult.actual) {
      return 'No output produced. Check if your code prints the result.';
    }

    if (testResult.actual.length > testResult.expected.length * 2) {
      return 'Output is much longer than expected. Check for extra print statements.';
    }

    if (testResult.actual.length < testResult.expected.length / 2) {
      return 'Output is much shorter than expected. Check if all results are printed.';
    }

    // Default feedback
    return 'Output does not match expected result. Check your logic and output format.';
  }

  /**
   * Calculate partial credit for test results
   * Useful for grading systems that award partial points
   */
  calculatePartialCredit(
    testResults: TestResult[],
    maxScore: number = 100
  ): { score: number; breakdown: { testNumber: number; points: number }[] } {
    const pointsPerTest = maxScore / testResults.length;
    const breakdown = testResults.map((result, index) => ({
      testNumber: index + 1,
      points: result.passed ? pointsPerTest : 0
    }));

    const score = breakdown.reduce((sum, item) => sum + item.points, 0);

    return {
      score: Math.round(score),
      breakdown
    };
  }
}

// Export singleton instance
export const testEvaluator = new TestEvaluator();
