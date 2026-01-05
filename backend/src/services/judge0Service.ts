import axios from 'axios';

const JUDGE0_API_URL = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY;

// Language ID mapping for Judge0
// Reference: https://github.com/judge0/judge0/blob/master/CHANGELOG.md
export const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,  // Node.js
  python: 71,      // Python 3
  java: 62,        // Java
  cpp: 54,         // C++ (GCC 9.2.0)
  c: 50,           // C (GCC 9.2.0)
};

interface Judge0SubmissionRequest {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
}

interface Judge0StatusResponse {
  id: number;
  description: string;
}

interface Judge0Response {
  stdout: string | null;
  stderr: string | null;
  status: Judge0StatusResponse;
  time: string | null;
  memory: number | null;
  compile_output: string | null;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  status: string;
  time: string;
  memory: number;
  error?: string;
}

export class Judge0Service {
  private apiUrl: string;
  private apiKey: string | undefined;

  constructor() {
    this.apiUrl = JUDGE0_API_URL;
    this.apiKey = JUDGE0_API_KEY;
  }

  /**
   * Execute code using Judge0 API
   */
  async executeCode(
    code: string,
    language: string,
    stdin?: string
  ): Promise<ExecutionResult> {
    try {
      const languageId = LANGUAGE_IDS[language.toLowerCase()];
      
      if (!languageId) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Step 1: Submit code to Judge0
      const submissionId = await this.submitCode(code, languageId, stdin);

      // Step 2: Poll for results with timeout (10 seconds)
      const result = await this.getSubmissionResult(submissionId, 10000);

      return result;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Judge0 API error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Submit code to Judge0 and get submission token
   */
  private async submitCode(
    code: string,
    languageId: number,
    stdin?: string
  ): Promise<number> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add API key if using RapidAPI
    if (this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey;
      headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com';
    }

    // Ensure code and stdin are strings
    const codeString = typeof code === 'string' ? code : String(code);
    const stdinString = stdin ? (typeof stdin === 'string' ? stdin : String(stdin)) : '';

    const payload: Judge0SubmissionRequest = {
      source_code: Buffer.from(codeString).toString('base64'),
      language_id: languageId,
    };

    if (stdinString) {
      payload.stdin = Buffer.from(stdinString).toString('base64');
    }

    const response = await axios.post(
      `${this.apiUrl}/submissions?base64_encoded=true&wait=false`,
      payload,
      { headers }
    );

    return response.data.token;
  }

  /**
   * Poll Judge0 for submission result with timeout
   */
  private async getSubmissionResult(
    token: number,
    timeoutMs: number
  ): Promise<ExecutionResult> {
    const startTime = Date.now();
    const pollInterval = 500; // Poll every 500ms

    while (Date.now() - startTime < timeoutMs) {
      const result = await this.fetchSubmission(token);

      // Check if execution is complete
      // Status IDs: 1=In Queue, 2=Processing, 3=Accepted, 4+=Various errors
      if (result.status.id > 2) {
        return this.formatResult(result);
      }

      // Wait before next poll
      await this.sleep(pollInterval);
    }

    // Timeout reached
    throw new Error('Code execution timeout exceeded (10 seconds)');
  }

  /**
   * Fetch submission details from Judge0
   */
  private async fetchSubmission(token: number): Promise<Judge0Response> {
    const headers: Record<string, string> = {};

    if (this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey;
      headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com';
    }

    const response = await axios.get(
      `${this.apiUrl}/submissions/${token}?base64_encoded=true`,
      { headers }
    );

    return response.data;
  }

  /**
   * Format Judge0 response to our standard format
   */
  private formatResult(response: Judge0Response): ExecutionResult {
    const stdout = response.stdout 
      ? Buffer.from(response.stdout, 'base64').toString('utf-8')
      : '';
    
    const stderr = response.stderr
      ? Buffer.from(response.stderr, 'base64').toString('utf-8')
      : '';

    const compileOutput = response.compile_output
      ? Buffer.from(response.compile_output, 'base64').toString('utf-8')
      : '';

    return {
      stdout,
      stderr: stderr || compileOutput,
      status: response.status.description,
      time: response.time || '0',
      memory: response.memory || 0,
    };
  }

  /**
   * Sleep utility for polling
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Run multiple test cases and return results
   */
  async runTestCases(
    code: string,
    language: string,
    testCases: Array<{ input: string; expected_output: string }>
  ): Promise<Array<{ passed: boolean; input: string; expected: string; actual: string; error?: string }>> {
    const results = [];

    for (const testCase of testCases) {
      try {
        const result = await this.executeCode(code, language, testCase.input);
        
        const actualOutput = result.stdout.trim();
        const expectedOutput = testCase.expected_output.trim();
        const passed = actualOutput === expectedOutput;

        results.push({
          passed,
          input: testCase.input,
          expected: expectedOutput,
          actual: actualOutput,
          error: result.stderr || (result.status !== 'Accepted' ? result.status : undefined)
        });
      } catch (error) {
        results.push({
          passed: false,
          input: testCase.input,
          expected: testCase.expected_output,
          actual: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return results;
  }
}
