import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { JPlagService } from '../services/jplagService';

const jplagService = new JPlagService();

/**
 * Analyze submissions for plagiarism
 * POST /api/plagiarism/analyze
 */
export async function analyzePlagiarism(req: Request, res: Response) {
  try {
    const { assignment_id } = req.body;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Validation
    if (!assignment_id) {
      return res.status(400).json({
        error: 'Missing required field',
        code: 'VALIDATION_ERROR',
        details: 'assignment_id is required'
      });
    }

    // Only instructors and admins can analyze plagiarism
    if (userRole !== 'instructor' && userRole !== 'admin') {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
        details: 'Only instructors and admins can analyze plagiarism'
      });
    }

    // Fetch assignment to get language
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

    // Fetch all submitted submissions for this assignment
    const { data: submissions, error: submissionsError } = await supabase
      .from('submissions')
      .select('id, student_id, code')
      .eq('assignment_id', assignment_id)
      .eq('status', 'submitted')
      .order('submitted_at', { ascending: false });

    if (submissionsError) {
      console.error('Error fetching submissions:', submissionsError);
      return res.status(500).json({
        error: 'Failed to fetch submissions',
        code: 'FETCH_ERROR',
        details: submissionsError.message
      });
    }

    // Check if there are enough submissions to compare
    if (!submissions || submissions.length < 2) {
      return res.status(400).json({
        error: 'Not enough submissions',
        code: 'INSUFFICIENT_DATA',
        details: 'At least 2 submissions are required for plagiarism analysis'
      });
    }

    // Get the most recent submission for each student
    const uniqueSubmissions = new Map();
    for (const submission of submissions) {
      if (!uniqueSubmissions.has(submission.student_id)) {
        uniqueSubmissions.set(submission.student_id, submission);
      }
    }

    const submissionsToAnalyze = Array.from(uniqueSubmissions.values());

    if (submissionsToAnalyze.length < 2) {
      return res.status(400).json({
        error: 'Not enough unique students',
        code: 'INSUFFICIENT_DATA',
        details: 'At least 2 different students are required for plagiarism analysis'
      });
    }

    // Analyze submissions using JPlag service
    const comparisons = await jplagService.analyzeSubmissions(
      submissionsToAnalyze,
      assignment.language
    );

    // Store results in database
    const { data: result, error: resultError } = await supabase
      .from('plagiarism_results')
      .insert({
        assignment_id,
        comparisons,
        analyzed_by: userId,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (resultError) {
      console.error('Error storing plagiarism results:', resultError);
      return res.status(500).json({
        error: 'Failed to store plagiarism results',
        code: 'STORE_ERROR',
        details: resultError.message
      });
    }

    return res.status(200).json({
      id: result.id,
      assignment_id: result.assignment_id,
      comparisons: result.comparisons,
      analyzed_at: result.created_at,
      total_comparisons: comparisons.length,
      total_students: submissionsToAnalyze.length
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get plagiarism results for an assignment
 * GET /api/plagiarism/results/:assignmentId
 */
export async function getPlagiarismResults(req: Request, res: Response) {
  try {
    const { assignmentId } = req.params;
    const userRole = req.user?.role;

    // Only instructors and admins can view plagiarism results
    if (userRole !== 'instructor' && userRole !== 'admin') {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
        details: 'Only instructors and admins can view plagiarism results'
      });
    }

    // Fetch the most recent plagiarism analysis for this assignment
    const { data: results, error } = await supabase
      .from('plagiarism_results')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error) {
      console.error('Error fetching plagiarism results:', error);
      return res.status(500).json({
        error: 'Failed to fetch plagiarism results',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({
        error: 'No plagiarism analysis found',
        code: 'NOT_FOUND',
        details: 'No plagiarism analysis has been performed for this assignment'
      });
    }

    // Fetch student information for the comparisons
    const result = results[0];
    const comparisons = result.comparisons as any[];
    
    // Get unique student IDs
    const studentIds = new Set<string>();
    comparisons.forEach((comp: any) => {
      studentIds.add(comp.student1_id);
      studentIds.add(comp.student2_id);
    });

    // Fetch student details
    const { data: students, error: studentsError } = await supabase
      .from('users')
      .select('id, email')
      .in('id', Array.from(studentIds));

    if (studentsError) {
      console.error('Error fetching student details:', studentsError);
      // Continue without student details
    }

    // Create a map of student IDs to emails
    const studentMap = new Map();
    if (students) {
      students.forEach(student => {
        studentMap.set(student.id, student.email);
      });
    }

    // Enrich comparisons with student emails
    const enrichedComparisons = comparisons.map((comp: any) => ({
      ...comp,
      student1_email: studentMap.get(comp.student1_id) || 'Unknown',
      student2_email: studentMap.get(comp.student2_id) || 'Unknown'
    }));

    return res.status(200).json({
      id: result.id,
      assignment_id: result.assignment_id,
      comparisons: enrichedComparisons,
      analyzed_at: result.created_at,
      total_comparisons: enrichedComparisons.length
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}
