import axios from 'axios';

/**
 * Piston Code Execution Service
 * Much faster alternative to Judge0 (1-3 seconds vs 10-20 seconds)
 * Free, no API key required
 */

const PISTON_API = 'https://emkc.org/api/v2/piston';

interface PistonExecuteRequest {
  language: string;
  version: string;
  files: Array<{
    name?: string;
    content: string;
  }>;
  stdin?: string;
  args?: string[];
  compile_timeout?: number;
  run_timeout?: number;
  compile_memory_limit?: number;
  run_memory_limit?: number;
}

interface PistonExecuteResponse {
  language: string;
  version: string;
  run: {
    stdout: string;
    stderr: string;
    code: number;
    signal: string | null;
    output: string;
  };
  compile?: {
    stdout: string;
    stderr: string;
    code: number;
    signal: string | null;
    output: string;
  };
}

interface ExecutionResult {
  stdout: string;
  stderr: string;
  status: string;
  time: string;
  memory: number;
  error?: string;
}

interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
  executionTime?: string;
  memory?: number;
}

export class PistonService {
  private languageMap: Record<string, { language: string; version: string; extension: string }> = {
    javascript: { language: 'javascript', version: '18.15.0', extension: 'js' },
    python: { language: 'python', version: '3.10.0', extension: 'py' },
    java: { language: 'java', version: '15.0.2', extension: 'java' },
    cpp: { language: 'c++', version: '10.2.0', extension: 'cpp' },
    c: { language: 'c', version: '10.2.0', extension: 'c' }
  };

  /**
   * Execute code with input
   */
  async executeCode(code: string, language: string, input: string = ''): Promise<ExecutionResult> {
    try {
      const startTime = Date.now();
      
      const langConfig = this.languageMap[language.toLowerCase()];
      if (!langConfig) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Prepare code based on language
      const preparedCode = this.prepareCode(code, language);

      const request: PistonExecuteRequest = {
        language: langConfig.language,
        version: langConfig.version,
        files: [{
          name: `main.${langConfig.extension}`,
          content: preparedCode
        }],
        stdin: input,
        compile_timeout: 10000,
        run_timeout: 3000,
        compile_memory_limit: -1,
        run_memory_limit: -1
      };

      const response = await axios.post<PistonExecuteResponse>(
        `${PISTON_API}/execute`,
        request,
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);

      // Check for compilation errors
      if (response.data.compile && response.data.compile.code !== 0) {
        return {
          stdout: '',
          stderr: response.data.compile.stderr || response.data.compile.output,
          status: 'Compilation Error',
          time: executionTime,
          memory: 0,
          error: response.data.compile.stderr || 'Compilation failed'
        };
      }

      // Check for runtime errors
      if (response.data.run.code !== 0) {
        return {
          stdout: response.data.run.stdout,
          stderr: response.data.run.stderr || response.data.run.output,
          status: 'Runtime Error',
          time: executionTime,
          memory: 0,
          error: response.data.run.stderr || 'Runtime error occurred'
        };
      }

      return {
        stdout: response.data.run.stdout,
        stderr: response.data.run.stderr,
        status: 'Accepted',
        time: executionTime,
        memory: 0 // Piston doesn't provide memory info
      };

    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          throw new Error('Execution timeout - code took too long to run');
        }
        throw new Error(`Execution failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Run multiple test cases with rate limiting
   * Runs in batches to avoid 429 rate limit errors
   */
  async runTestCases(
    code: string,
    language: string,
    testCases: Array<{ input: string; expected_output: string }>
  ): Promise<TestResult[]> {
    const results: TestResult[] = [];
    const BATCH_SIZE = 3; // Run 3 tests at a time to avoid rate limits
    const DELAY_BETWEEN_BATCHES = 500; // 500ms delay between batches

    // Process test cases in batches
    for (let i = 0; i < testCases.length; i += BATCH_SIZE) {
      const batch = testCases.slice(i, i + BATCH_SIZE);
      
      // Run batch in parallel
      const batchPromises = batch.map(async (testCase) => {
        try {
          const result = await this.executeCode(code, language, testCase.input);

          const actualOutput = result.stdout.trim();
          const expectedOutput = testCase.expected_output.trim();
          const passed = this.compareOutputs(actualOutput, expectedOutput);

          return {
            passed,
            input: testCase.input,
            expected: expectedOutput,
            actual: actualOutput,
            error: result.error || (result.status !== 'Accepted' ? result.stderr : undefined),
            executionTime: result.time,
            memory: result.memory
          };

        } catch (error) {
          // Handle rate limit errors with retry
          if (error instanceof Error && error.message.includes('429')) {
            // Wait and retry once
            await this.delay(1000);
            try {
              const result = await this.executeCode(code, language, testCase.input);
              const actualOutput = result.stdout.trim();
              const expectedOutput = testCase.expected_output.trim();
              const passed = this.compareOutputs(actualOutput, expectedOutput);

              return {
                passed,
                input: testCase.input,
                expected: expectedOutput,
                actual: actualOutput,
                error: result.error || (result.status !== 'Accepted' ? result.stderr : undefined),
                executionTime: result.time,
                memory: result.memory
              };
            } catch (retryError) {
              return {
                passed: false,
                input: testCase.input,
                expected: testCase.expected_output,
                actual: '',
                error: 'Rate limit exceeded. Please try again in a moment.'
              };
            }
          }

          return {
            passed: false,
            input: testCase.input,
            expected: testCase.expected_output,
            actual: '',
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      });

      // Wait for batch to complete
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Delay between batches (except for last batch)
      if (i + BATCH_SIZE < testCases.length) {
        await this.delay(DELAY_BETWEEN_BATCHES);
      }
    }

    return results;
  }

  /**
   * Delay helper for rate limiting
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Prepare code based on language
   * Adds wrapper code to call functions and print results
   */
  private prepareCode(code: string, language: string): string {
    const lang = language.toLowerCase();

    // Java: Ensure class name is Main
    if (lang === 'java') {
      // Replace any public class declaration with Main
      let preparedCode = code.replace(/public\s+class\s+\w+/g, 'public class Main');
      
      // If no public class found, wrap in Main class
      if (!preparedCode.includes('public class Main')) {
        preparedCode = `public class Main {\n${code}\n}`;
      }
      
      return preparedCode;
    }

    // Python: Add wrapper to call function and print result
    if (lang === 'python') {
      // Check if code already has print statement or if __name__ == '__main__'
      if (code.includes('print(') || code.includes('if __name__')) {
        return code;
      }
      
      // Extract function name from def statement
      const funcMatch = code.match(/def\s+(\w+)\s*\(/);
      if (funcMatch) {
        const funcName = funcMatch[1];
        // Add wrapper that reads input and calls function
        return `${code}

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
                result = ${funcName}(*args)
            else:
                arg = ast.literal_eval(input_data)
                result = ${funcName}(arg)
            print(result)
        except:
            # If evaluation fails, pass as string
            result = ${funcName}(input_data)
            print(result)
`;
      }
      
      return code;
    }

    // JavaScript: Add wrapper to call function and print result
    if (lang === 'javascript') {
      // Check if code already has console.log
      if (code.includes('console.log(')) {
        return code;
      }
      
      // Extract function name
      const funcMatch = code.match(/function\s+(\w+)\s*\(/);
      if (funcMatch) {
        const funcName = funcMatch[1];
        // Add wrapper that reads input and calls function
        return `${code}

// Auto-generated wrapper
const input = require('fs').readFileSync(0, 'utf-8').trim();
if (input) {
  try {
    // Parse input as JSON
    const args = JSON.parse('[' + input + ']');
    const result = ${funcName}(...args);
    console.log(JSON.stringify(result));
  } catch (e) {
    // If parsing fails, pass as string
    const result = ${funcName}(input);
    console.log(result);
  }
}
`;
      }
      
      return code;
    }

    return code;
  }

  /**
   * Compare outputs with flexible matching
   */
  private compareOutputs(actual: string, expected: string): boolean {
    const normalizedActual = this.normalizeOutput(actual);
    const normalizedExpected = this.normalizeOutput(expected);
    return normalizedActual === normalizedExpected;
  }

  /**
   * Normalize output for comparison
   * Handles whitespace differences, array formatting, etc.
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
   * Get available languages
   */
  async getRuntimes(): Promise<any[]> {
    try {
      const response = await axios.get(`${PISTON_API}/runtimes`);
      return response.data;
    } catch (error) {
      console.error('Error fetching runtimes:', error);
      return [];
    }
  }
}

// Export singleton instance
export const pistonService = new PistonService();
