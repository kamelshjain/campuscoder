import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { Judge0Service } from '../services/judge0Service';
import { TestCase, TestResult } from '../types/database';

const judge0Service = new Judge0Service();

/**
 * Submit code for an assignment
 * POST /api/submissions
 */
export async function createSubmission(req: Request, res: Response) {
  try {
    const { assignment_id, code } = req.body;
    const student_id = req.user?.id;

    // Validation
    if (!assignment_id || !code) {
      return res.status(400).json({
        error: 'Missing required fields',
        code: 'VALIDATION_ERROR',
        details: 'assignment_id and code are required'
      });
    }

    if (!student_id) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED'
      });
    }

    // Fetch assignment to get test cases and language
    const { data: assignment, error: assignmentError } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', assignment_id)
      .single();

    if (assignmentError) {
      if (assignmentError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Assignment not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching assignment:', assignmentError);
      return res.status(500).json({
        error: 'Failed to fetch assignment',
        code: 'FETCH_ERROR',
        details: assignmentError.message
      });
    }

    // Execute code against test cases
    const testResults: any[] = [];
    const testCases: any[] = assignment.test_cases || [];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];

      try {
        const result = await judge0Service.executeCode(
          code,
          assignment.language,
          testCase.input
        );

        // Normalize output for comparison (trim whitespace)
        const actualOutput = result.stdout.trim();
        const expectedOutput = testCase.expected_output.trim();
        const passed = actualOutput === expectedOutput;

        // Mask output for hidden test cases
        const isHidden = testCase.is_hidden === true;

        testResults.push({
          test_case_id: i,
          passed,
          actual_output: isHidden ? 'Hidden' : actualOutput,
          expected_output: isHidden ? 'Hidden' : expectedOutput,
          is_hidden: isHidden,
          error: result.stderr || undefined
        });
      } catch (error) {
        // If execution fails, mark test as failed with error
        const isHidden = testCase.is_hidden === true;

        testResults.push({
          test_case_id: i,
          passed: false,
          actual_output: isHidden ? 'Hidden' : '',
          expected_output: isHidden ? 'Hidden' : testCase.expected_output,
          is_hidden: isHidden,
          error: error instanceof Error ? error.message : 'Execution failed'
        });
      }
    }

    // Save submission to database
    const { data: submission, error: submissionError } = await supabase
      .from('submissions')
      .insert({
        assignment_id,
        student_id,
        code,
        status: 'submitted',
        test_results: testResults,
        submitted_at: new Date().toISOString()
      })
      .select()
      .single();

    if (submissionError) {
      console.error('Error creating submission:', submissionError);
      return res.status(500).json({
        error: 'Failed to create submission',
        code: 'CREATE_ERROR',
        details: submissionError.message
      });
    }

    return res.status(201).json(submission);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

/**
 * Get submissions for an assignment
 * GET /api/submissions/assignment/:assignmentId
 */
export async function getSubmissionsByAssignment(req: Request, res: Response) {
  try {
    const { assignmentId } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED'
      });
    }

    let query = supabase
      .from('submissions')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('submitted_at', { ascending: false });

    // Students can only see their own submissions
    if (userRole === 'student') {
      query = query.eq('student_id', userId);
    }

    const { data: submissions, error } = await query;

    if (error) {
      console.error('Error fetching submissions:', error);
      return res.status(500).json({
        error: 'Failed to fetch submissions',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(submissions);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

/**
 * Get a specific submission by ID
 * GET /api/submissions/:id
 */
export async function getSubmissionById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'NOT_AUTHENTICATED'
      });
    }

    const { data: submission, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Submission not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching submission:', error);
      return res.status(500).json({
        error: 'Failed to fetch submission',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    // Students can only view their own submissions
    if (userRole === 'student' && submission.student_id !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN'
      });
    }

    return res.status(200).json(submission);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}
