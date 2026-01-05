import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { aiAnalysisService, QuestionSubmission } from '../services/aiAnalysisService';
import { performanceAnalyzer } from '../services/performanceAnalyzer';
import { trendsCalculator } from '../services/trendsCalculator';

/**
 * Generate AI analysis for a completed test
 * POST /api/tests/:id/generate-analysis
 */
export async function generateAnalysis(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get test details
    const { data: test, error: testError } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('id', id)
      .eq('student_id', userId)
      .single();

    if (testError || !test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Check if test is completed
    if (test.status !== 'completed' && test.status !== 'expired') {
      return res.status(400).json({ error: 'Test must be completed before generating analysis' });
    }

    // Check if analysis already exists
    const { data: existingAnalysis } = await supabase
      .from('test_analysis')
      .select('id')
      .eq('test_id', id)
      .single();

    if (existingAnalysis) {
      return res.status(400).json({ 
        error: 'Analysis already exists for this test',
        analysisId: existingAnalysis.id
      });
    }

    // Get submissions for this test
    const { data: submissions, error: submissionsError } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', id);

    if (submissionsError) {
      console.error('Error fetching submissions:', submissionsError);
      return res.status(500).json({ error: 'Failed to fetch submissions' });
    }

    if (!submissions || submissions.length === 0) {
      return res.status(400).json({ error: 'No submissions found for this test' });
    }

    // Prepare question submissions for analysis
    const questions = test.questions as any[];
    const questionSubmissions: QuestionSubmission[] = questions.map((q: any) => {
      const submission = submissions.find(s => s.question_id === q.question_id);
      const testResults = submission?.test_results || [];
      
      const passedTests = Array.isArray(testResults) 
        ? testResults.filter((r: any) => r.passed).length 
        : 0;
      const totalTests = Array.isArray(testResults) ? testResults.length : 0;

      return {
        question_id: q.question_id,
        question_title: q.title,
        question_text: q.question,
        difficulty_level: test.difficulty_level,
        language: q.language,
        student_code: submission?.code || '',
        test_results: {
          passed: passedTests,
          failed: totalTests - passedTests,
          total: totalTests
        },
        passed: submission?.passed || false
      };
    });

    // Calculate time taken
    const startTime = new Date(test.started_at);
    const endTime = test.finished_at ? new Date(test.finished_at) : new Date(test.expires_at);
    const totalTimeMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000);

    // Calculate score
    const passedCount = questionSubmissions.filter(q => q.passed).length;
    const score = `${passedCount}/${questionSubmissions.length}`;

    // Generate AI analysis
    const analysis = await aiAnalysisService.generateAnalysis({
      test_id: id,
      student_id: userId,
      difficulty_level: test.difficulty_level,
      questions: questionSubmissions,
      total_time_minutes: totalTimeMinutes,
      score
    });

    // Enhance with performance metrics
    const enhancedQuestionFeedback = analysis.question_feedback.map(qf => {
      const submission = questionSubmissions.find(q => q.question_id === qf.question_id);
      if (submission) {
        const metrics = performanceAnalyzer.analyzeCode(
          submission.student_code,
          submission.language,
          submission.passed
        );
        
        return {
          ...qf,
          code_quality_score: Math.round((qf.code_quality_score + metrics.codeQuality) / 2),
          efficiency_score: Math.round((qf.efficiency_score + metrics.efficiency) / 2),
          performance_metrics: metrics
        };
      }
      return qf;
    });

    // Save analysis to database
    const { data: savedAnalysis, error: saveError } = await supabase
      .from('test_analysis')
      .insert({
        test_id: id,
        overall_analysis: analysis.overall_analysis,
        overall_score: analysis.overall_score,
        strengths: analysis.strengths,
        improvements: analysis.improvements,
        tips: analysis.tips,
        question_feedback: enhancedQuestionFeedback,
        recommended_focus: analysis.recommended_focus
      })
      .select()
      .single();

    if (saveError) {
      console.error('Error saving analysis:', saveError);
      return res.status(500).json({ error: 'Failed to save analysis' });
    }

    res.status(201).json({
      message: 'Analysis generated successfully',
      analysis: savedAnalysis
    });
  } catch (error) {
    console.error('Error generating analysis:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get analysis for a specific test
 * GET /api/tests/:id/analysis
 */
export async function getAnalysis(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify test belongs to user
    const { data: test, error: testError } = await supabase
      .from('timed_tests')
      .select('id, student_id')
      .eq('id', id)
      .eq('student_id', userId)
      .single();

    if (testError || !test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Get analysis
    const { data: analysis, error: analysisError } = await supabase
      .from('test_analysis')
      .select('*')
      .eq('test_id', id)
      .single();

    if (analysisError || !analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.json({ analysis });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get analysis history for current user
 * GET /api/tests/analysis/history
 */
export async function getAnalysisHistory(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    const { difficulty, limit = '10' } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Build query
    let query = supabase
      .from('test_analysis')
      .select(`
        *,
        timed_tests!inner(
          id,
          difficulty_level,
          started_at,
          finished_at,
          status,
          questions
        )
      `)
      .eq('timed_tests.student_id', userId)
      .order('generated_at', { ascending: false })
      .limit(parseInt(limit as string));

    // Apply difficulty filter
    if (difficulty) {
      query = query.eq('timed_tests.difficulty_level', difficulty);
    }

    const { data: analyses, error } = await query;

    if (error) {
      console.error('Error fetching analysis history:', error);
      return res.status(500).json({ error: 'Failed to fetch analysis history' });
    }

    res.json({ analyses: analyses || [] });
  } catch (error) {
    console.error('Error fetching analysis history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get performance trends for current user
 * GET /api/tests/analysis/trends
 */
export async function getPerformanceTrends(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get all analyses for user
    const { data: analyses, error } = await supabase
      .from('test_analysis')
      .select(`
        *,
        timed_tests!inner(
          id,
          difficulty_level,
          started_at,
          status
        )
      `)
      .eq('timed_tests.student_id', userId)
      .order('generated_at', { ascending: true });

    if (error) {
      console.error('Error fetching trends:', error);
      return res.status(500).json({ error: 'Failed to fetch trends' });
    }

    if (!analyses || analyses.length === 0) {
      return res.json({
        trends: {
          totalTests: 0,
          averageScore: 0,
          improvement: 0,
          scoreHistory: [],
          skillDevelopment: {},
          mostImprovedAreas: [],
          recommendedFocus: []
        }
      });
    }

    // Calculate comprehensive trends using the trends calculator
    const trends = trendsCalculator.calculateTrends(analyses as any);

    res.json({ trends });
  } catch (error) {
    console.error('Error fetching performance trends:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Helper function to count occurrences
 */
function countOccurrences(items: string[]): Record<string, number> {
  return items.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}
