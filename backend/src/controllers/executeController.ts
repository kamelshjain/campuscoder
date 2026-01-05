import { Request, Response } from 'express';
import { Judge0Service } from '../services/judge0Service';

const judge0Service = new Judge0Service();

interface ExecuteRequest {
  code: string;
  language: string;
  stdin?: string;
}

/**
 * Execute code using Judge0
 * POST /api/execute
 */
export const executeCode = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, language, stdin }: ExecuteRequest = req.body;

    // Validate required fields
    if (!code || !language) {
      res.status(400).json({
        error: 'Missing required fields',
        code: 'VALIDATION_ERROR',
        details: 'Both code and language are required',
      });
      return;
    }

    // Execute code
    const result = await judge0Service.executeCode(code, language, stdin);

    res.status(200).json(result);
  } catch (error) {
    console.error('Code execution error:', error);

    if (error instanceof Error) {
      // Handle specific error types
      if (error.message.includes('Unsupported language')) {
        res.status(400).json({
          error: error.message,
          code: 'UNSUPPORTED_LANGUAGE',
        });
        return;
      }

      if (error.message.includes('timeout')) {
        res.status(408).json({
          error: 'Code execution timeout',
          code: 'EXECUTION_TIMEOUT',
          details: error.message,
        });
        return;
      }

      if (error.message.includes('Judge0 API error')) {
        res.status(503).json({
          error: 'Code execution service unavailable',
          code: 'SERVICE_UNAVAILABLE',
          details: error.message,
        });
        return;
      }
    }

    // Generic error
    res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  }
};
