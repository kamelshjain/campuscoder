import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { Assignment, TestCase } from '../types/database';

// Get assignment statistics (instructor/admin only)
export async function getAssignmentStatistics(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Check if user is instructor or admin
    if (!req.user || (req.user.role !== 'instructor' && req.user.role !== 'admin')) {
      return res.status(403).json({
        error: 'Only instructors and admins can view statistics',
        code: 'FORBIDDEN'
      });
    }

    // Get assignment details
    const { data: assignment, error: assignmentError } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (assignmentError) {
      if (assignmentError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Assignment not found',
          code: 'NOT_FOUND'
        });
      }
      return res.status(500).json({
        error: 'Failed to fetch assignment',
        code: 'FETCH_ERROR',
        details: assignmentError.message
      });
    }

    // Get all submissions for this assignment
    const { data: submissions, error: submissionsError } = await supabase
      .from('submissions')
      .select('*')
      .eq('assignment_id', id);

    if (submissionsError) {
      return res.status(500).json({
        error: 'Failed to fetch submissions',
        code: 'FETCH_ERROR',
        details: submissionsError.message
      });
    }

    // Calculate statistics
    const totalSubmissions = submissions?.length || 0;
    const uniqueStudents = new Set(submissions?.map(s => s.student_id)).size;
    
    let totalPassed = 0;
    let totalFailed = 0;
    
    submissions?.forEach(submission => {
      const testResults = submission.test_results || [];
      const allPassed = testResults.every((result: any) => result.passed);
      if (allPassed && testResults.length > 0) {
        totalPassed++;
      } else {
        totalFailed++;
      }
    });

    return res.status(200).json({
      assignment_id: id,
      assignment_title: assignment.title,
      total_submissions: totalSubmissions,
      unique_students: uniqueStudents,
      submissions_passed: totalPassed,
      submissions_failed: totalFailed,
      test_cases_count: assignment.test_cases?.length || 0
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get all assignments
export async function getAssignments(req: Request, res: Response) {
  try {
    const { data: assignments, error } = await supabase
      .from('assignments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching assignments:', error);
      return res.status(500).json({
        error: 'Failed to fetch assignments',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(assignments);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get assignment by ID
export async function getAssignmentById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const { data: assignment, error } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Assignment not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching assignment:', error);
      return res.status(500).json({
        error: 'Failed to fetch assignment',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(assignment);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Create new assignment (instructor only)
export async function createAssignment(req: Request, res: Response) {
  try {
    const { title, description, language, test_cases } = req.body;

    // Validation
    if (!title || !description || !language) {
      return res.status(400).json({
        error: 'Missing required fields',
        code: 'VALIDATION_ERROR',
        details: 'title, description, and language are required'
      });
    }

    // Validate test cases format if provided
    if (test_cases && !Array.isArray(test_cases)) {
      return res.status(400).json({
        error: 'Invalid test_cases format',
        code: 'VALIDATION_ERROR',
        details: 'test_cases must be an array'
      });
    }

    // Validate each test case
    if (test_cases) {
      for (const testCase of test_cases) {
        if (!testCase.input || !testCase.expected_output) {
          return res.status(400).json({
            error: 'Invalid test case format',
            code: 'VALIDATION_ERROR',
            details: 'Each test case must have input and expected_output'
          });
        }
      }
    }

    const { data: assignment, error } = await supabase
      .from('assignments')
      .insert({
        title,
        description,
        language,
        test_cases: test_cases || [],
        created_by: req.user?.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating assignment:', error);
      return res.status(500).json({
        error: 'Failed to create assignment',
        code: 'CREATE_ERROR',
        details: error.message
      });
    }

    return res.status(201).json(assignment);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Update assignment (instructor only)
export async function updateAssignment(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { title, description, language, test_cases } = req.body;

    // Check if assignment exists
    const { data: existingAssignment, error: fetchError } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Assignment not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching assignment:', fetchError);
      return res.status(500).json({
        error: 'Failed to fetch assignment',
        code: 'FETCH_ERROR',
        details: fetchError.message
      });
    }

    // Validate test cases format if provided
    if (test_cases && !Array.isArray(test_cases)) {
      return res.status(400).json({
        error: 'Invalid test_cases format',
        code: 'VALIDATION_ERROR',
        details: 'test_cases must be an array'
      });
    }

    // Validate each test case
    if (test_cases) {
      for (const testCase of test_cases) {
        if (!testCase.input || !testCase.expected_output) {
          return res.status(400).json({
            error: 'Invalid test case format',
            code: 'VALIDATION_ERROR',
            details: 'Each test case must have input and expected_output'
          });
        }
      }
    }

    // Build update object with only provided fields
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (language !== undefined) updateData.language = language;
    if (test_cases !== undefined) updateData.test_cases = test_cases;

    const { data: assignment, error } = await supabase
      .from('assignments')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating assignment:', error);
      return res.status(500).json({
        error: 'Failed to update assignment',
        code: 'UPDATE_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(assignment);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}
