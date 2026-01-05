import { Request, Response } from 'express';
import { questionAnalysisService } from '../services/questionAnalysisService';
import { supabase } from '../lib/supabase';

/**
 * Get AI analysis for a submitted question
 * POST /api/tests/:testId/questions/:questionId/analyze
 */
export const getQuestionAnalysis = async (req: Request, res: Response) => {
  try {
    const { testId, questionId } = req.params;
    const userId = (req as any).user.id;

    // Get the user's submission
    const { data: submission, error: submissionError } = await supabase
      .from('timed_test_submissions')
      .select('code, test_results, score')
      .eq('test_id', testId)
      .eq('question_id', questionId)
      .eq('user_id', userId)
      .eq('is_final_submission', true)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();

    if (submissionError || !submission) {
      return res.status(404).json({ error: 'No submission found for this question' });
    }

    // Get question details
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('title, question, language')
      .eq('id', questionId)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Calculate test results
    const testResults = submission.test_results || [];
    const passedTests = testResults.filter((r: any) => r.passed).length;

    // Generate analysis
    const analysis = await questionAnalysisService.analyzeCode({
      questionTitle: question.title,
      questionDescription: question.question,
      userCode: submission.code,
      language: question.language,
      testResults: {
        passed: passedTests,
        total: testResults.length
      }
    });

    res.json({
      success: true,
      analysis: {
        improvements: analysis.improvements,
        betterApproach: analysis.betterApproach,
        score: submission.score,
        testsPassed: passedTests,
        testsTotal: testResults.length
      },
      metadata: {
        modelUsed: analysis.modelUsed,
        tokensUsed: analysis.tokensUsed
      }
    });
  } catch (error) {
    console.error('Error getting question analysis:', error);
    res.status(500).json({
      error: 'Failed to generate analysis',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Check if analysis is available (rate limiting)
 * GET /api/tests/:testId/analysis-available
 */
export const checkAnalysisAvailable = async (req: Request, res: Response) => {
  try {
    const { testId } = req.params;
    const userId = (req as any).user.id;

    // Count how many analyses the user has requested for this test
    // This would require a separate table to track, for now just return true
    // TODO: Implement rate limiting table

    res.json({
      available: true,
      remaining: 10, // Placeholder
      limit: 10
    });
  } catch (error) {
    console.error('Error checking analysis availability:', error);
    res.status(500).json({
      error: 'Failed to check analysis availability'
    });
  }
};
