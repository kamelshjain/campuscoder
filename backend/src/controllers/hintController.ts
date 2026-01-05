import { Request, Response } from 'express';
import { generateHints } from '../services/hintService';
import { supabase } from '../lib/supabase';

/**
 * POST /api/hints
 * Generate AI hints for student code
 */
export async function requestHint(req: Request, res: Response): Promise<void> {
  try {
    const { code, assignmentId, language } = req.body;
    const userId = (req as any).user?.id;

    // Validate required fields
    if (!code || !assignmentId || !language) {
      res.status(400).json({
        error: 'Missing required fields',
        code: 'VALIDATION_ERROR',
        details: 'code, assignmentId, and language are required'
      });
      return;
    }

    if (!userId) {
      res.status(401).json({
        error: 'Unauthorized',
        code: 'UNAUTHORIZED'
      });
      return;
    }

    // Fetch assignment details
    const { data: assignment, error: assignmentError } = await supabase
      .from('assignments')
      .select('description, title')
      .eq('id', assignmentId)
      .single();

    if (assignmentError || !assignment) {
      res.status(404).json({
        error: 'Assignment not found',
        code: 'NOT_FOUND'
      });
      return;
    }

    // Generate hints
    const problemDescription = `${assignment.title}\n\n${assignment.description}`;
    const hintResponse = await generateHints({
      code,
      problemDescription,
      language
    });

    // Store hint request in database
    const { error: insertError } = await supabase
      .from('hint_requests')
      .insert({
        student_id: userId,
        assignment_id: assignmentId,
        code_snapshot: code,
        hints: hintResponse.hints,
        confidence: hintResponse.confidence
      });

    if (insertError) {
      console.error('Error storing hint request:', insertError);
      // Continue anyway - don't fail the request if storage fails
    }

    // Return hints to client
    res.status(200).json({
      hints: hintResponse.hints,
      confidence: hintResponse.confidence
    });

  } catch (error) {
    console.error('Error in requestHint:', error);
    res.status(500).json({
      error: 'Failed to generate hints',
      code: 'INTERNAL_ERROR'
    });
  }
}

/**
 * GET /api/hints/history/:assignmentId
 * Get hint history for a student on a specific assignment
 */
export async function getHintHistory(req: Request, res: Response): Promise<void> {
  try {
    const { assignmentId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      res.status(401).json({
        error: 'Unauthorized',
        code: 'UNAUTHORIZED'
      });
      return;
    }

    const { data: hints, error } = await supabase
      .from('hint_requests')
      .select('id, hints, confidence, created_at')
      .eq('student_id', userId)
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      throw error;
    }

    res.status(200).json({ hints: hints || [] });

  } catch (error) {
    console.error('Error in getHintHistory:', error);
    res.status(500).json({
      error: 'Failed to fetch hint history',
      code: 'INTERNAL_ERROR'
    });
  }
}
