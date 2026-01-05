import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { selectRandomQuestions, validateQuestionAvailability } from '../services/questionSelector';
import { testEvaluator } from '../services/testEvaluator';

/**
 * Start a new timed test
 * POST /api/tests/start
 */
export async function startTimedTest(req: Request, res: Response) {
  try {
    const { difficulty_level } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!difficulty_level || !['easy', 'medium', 'hard'].includes(difficulty_level)) {
      return res.status(400).json({ error: 'Invalid difficulty level. Must be easy, medium, or hard.' });
    }

    // Get user's college
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('college_id, role')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can take timed tests' });
    }

    if (!user.college_id) {
      return res.status(400).json({ error: 'User must be associated with a college' });
    }

    // First, expire any tests that should be expired
    await supabase.rpc('expire_timed_tests');

    // Check if student already has an active test
    const { data: activeTest, error: activeTestError } = await supabase
      .from('timed_tests')
      .select('id, expires_at')
      .eq('student_id', userId)
      .eq('status', 'active')
      .single();

    if (activeTest && !activeTestError) {
      return res.status(400).json({
        error: 'You already have an active test',
        activeTestId: activeTest.id,
        expiresAt: activeTest.expires_at
      });
    }

    // Validate question availability
    const availability = await validateQuestionAvailability(user.college_id, difficulty_level);

    if (!availability.available) {
      return res.status(400).json({ error: availability.message });
    }

    // Select random questions
    const questions = await selectRandomQuestions(user.college_id, difficulty_level);

    // Create timed test (expires in 1 hour)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    const { data: test, error: testError } = await supabase
      .from('timed_tests')
      .insert({
        student_id: userId,
        college_id: user.college_id,
        difficulty_level,
        questions: questions,
        expires_at: expiresAt.toISOString(),
        status: 'active'
      })
      .select()
      .single();

    if (testError) {
      console.error('Error creating timed test:', testError);
      return res.status(500).json({ error: 'Failed to create timed test' });
    }

    res.status(201).json({
      message: 'Timed test started successfully',
      test: {
        id: test.id,
        difficulty_level: test.difficulty_level,
        questions: questions.map(q => ({
          question_id: q.question_id,
          title: q.title,
          question: q.question,
          language: q.language
        })),
        started_at: test.started_at,
        expires_at: test.expires_at,
        status: test.status
      }
    });
  } catch (error) {
    console.error('Error starting timed test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get active timed test for current user
 * GET /api/tests/active
 */
export async function getActiveTest(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // First, expire any tests that should be expired
    await supabase.rpc('expire_timed_tests');

    const { data: test, error } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('student_id', userId)
      .eq('status', 'active')
      .single();

    if (error || !test) {
      return res.status(404).json({ error: 'No active test found' });
    }

    // Get submissions for this test
    const { data: submissions } = await supabase
      .from('timed_test_submissions')
      .select('question_id, code, test_results')
      .eq('test_id', test.id);

    res.json({
      test: {
        id: test.id,
        difficulty_level: test.difficulty_level,
        questions: test.questions,
        started_at: test.started_at,
        expires_at: test.expires_at,
        status: test.status,
        submissions: submissions || []
      }
    });
  } catch (error) {
    console.error('Error fetching active test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get specific timed test by ID
 * GET /api/tests/:id
 */
export async function getTestById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: test, error } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('id', id)
      .eq('student_id', userId)
      .single();

    if (error || !test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Get submissions for this test
    const { data: submissions } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', test.id);

    res.json({
      test: {
        id: test.id,
        difficulty_level: test.difficulty_level,
        questions: test.questions,
        started_at: test.started_at,
        expires_at: test.expires_at,
        finished_at: test.finished_at,
        status: test.status,
        submissions: submissions || []
      }
    });
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Submit code for a question in a timed test
 * POST /api/tests/:id/submit-question
 */
export async function submitQuestion(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { question_id, code } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!question_id || !code) {
      return res.status(400).json({ error: 'Question ID and code are required' });
    }

    // Verify test exists and is active
    const { data: test, error: testError } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('id', id)
      .eq('student_id', userId)
      .single();

    if (testError || !test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    if (test.status !== 'active') {
      return res.status(400).json({ error: 'Test is not active' });
    }

    // Check if test has expired
    if (new Date(test.expires_at) < new Date()) {
      // Auto-expire the test
      await supabase
        .from('timed_tests')
        .update({ status: 'expired' })
        .eq('id', id);

      return res.status(400).json({ error: 'Test has expired' });
    }

    // Verify question belongs to this test
    const questions = test.questions as any[];
    const question = questions.find((q: any) => q.question_id === question_id);

    if (!question) {
      return res.status(400).json({ error: 'Question not found in this test' });
    }

    // Evaluate code against test cases
    const evaluation = await testEvaluator.evaluateCode(
      code,
      question.language,
      question.test_cases
    );

    // Save or update submission
    const { data: submission, error: submissionError } = await supabase
      .from('timed_test_submissions')
      .upsert({
        test_id: id,
        question_id,
        code,
        test_results: evaluation.testResults,
        passed: evaluation.allPassed
      }, {
        onConflict: 'test_id,question_id'
      })
      .select()
      .single();

    if (submissionError) {
      console.error('Error saving submission:', submissionError);
      return res.status(500).json({ error: 'Failed to save submission' });
    }

    res.json({
      message: 'Question submitted successfully',
      submission: {
        question_id: submission.question_id,
        test_results: submission.test_results,
        passed: submission.passed,
        score: evaluation.score,
        totalTests: evaluation.totalTests,
        passedTests: evaluation.passedTests,
        submitted_at: submission.submitted_at
      }
    });
  } catch (error) {
    console.error('Error submitting question:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get test results with detailed information
 * GET /api/tests/:id/results
 */
export async function getTestResults(req: Request, res: Response) {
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

    // Get submissions with detailed results
    const { data: submissions } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', id);

    // Calculate statistics
    const questions = test.questions as any[];
    const totalQuestions = questions.length;
    const submittedQuestions = submissions?.length || 0;
    const passedQuestions = submissions?.filter(s => s.passed).length || 0;

    // Calculate time taken
    const startTime = new Date(test.started_at);
    const endTime = test.finished_at ? new Date(test.finished_at) : new Date(test.expires_at);
    const timeTakenMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000);

    // Prepare detailed results
    const questionResults = questions.map((q: any) => {
      const submission = submissions?.find(s => s.question_id === q.question_id);
      return {
        question_id: q.question_id,
        title: q.title,
        question: q.question,
        language: q.language,
        submitted: !!submission,
        passed: submission?.passed || false,
        code: submission?.code || null,
        test_results: submission?.test_results || [],
        submitted_at: submission?.submitted_at || null,
        // Include visible/hidden test breakdown if available
        visible_tests_passed: submission?.visible_tests_passed,
        visible_tests_total: submission?.visible_tests_total,
        hidden_tests_passed: submission?.hidden_tests_passed,
        hidden_tests_total: submission?.hidden_tests_total
      };
    });

    res.json({
      results: {
        test_id: test.id,
        difficulty_level: test.difficulty_level,
        status: test.status,
        started_at: test.started_at,
        finished_at: test.finished_at,
        expires_at: test.expires_at,
        time_taken_minutes: timeTakenMinutes,
        statistics: {
          total_questions: totalQuestions,
          submitted_questions: submittedQuestions,
          passed_questions: passedQuestions,
          score_percentage: totalQuestions > 0 ? Math.round((passedQuestions / totalQuestions) * 100) : 0
        },
        questions: questionResults
      }
    });
  } catch (error) {
    console.error('Error fetching test results:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get test history for current user
 * GET /api/tests/history
 */
export async function getTestHistory(req: Request, res: Response) {
  try {
    const userId = req.user?.id;
    const { difficulty, status, limit = '20', offset = '0' } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Build query
    let query = supabase
      .from('timed_tests')
      .select('*, timed_test_submissions(count)', { count: 'exact' })
      .eq('student_id', userId)
      .order('started_at', { ascending: false });

    // Apply filters
    if (difficulty) {
      query = query.eq('difficulty_level', difficulty);
    }

    if (status) {
      query = query.eq('status', status);
    }

    // Apply pagination
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);
    query = query.range(offsetNum, offsetNum + limitNum - 1);

    const { data: tests, error, count } = await query;

    if (error) {
      console.error('Error fetching test history:', error);
      return res.status(500).json({ error: 'Failed to fetch test history' });
    }

    // Enhance with submission counts and scores
    const enhancedTests = await Promise.all((tests || []).map(async (test) => {
      const { data: submissions } = await supabase
        .from('timed_test_submissions')
        .select('passed')
        .eq('test_id', test.id);

      const questions = test.questions as any[];
      const totalQuestions = questions.length;
      const passedQuestions = submissions?.filter(s => s.passed).length || 0;
      const scorePercentage = totalQuestions > 0 ? Math.round((passedQuestions / totalQuestions) * 100) : 0;

      // Calculate time taken
      const startTime = new Date(test.started_at);
      const endTime = test.finished_at ? new Date(test.finished_at) : new Date(test.expires_at);
      const timeTakenMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000);

      return {
        id: test.id,
        difficulty_level: test.difficulty_level,
        status: test.status,
        started_at: test.started_at,
        finished_at: test.finished_at,
        time_taken_minutes: timeTakenMinutes,
        total_questions: totalQuestions,
        passed_questions: passedQuestions,
        score_percentage: scorePercentage
      };
    }));

    res.json({
      tests: enhancedTests,
      pagination: {
        total: count || 0,
        limit: limitNum,
        offset: offsetNum,
        hasMore: (count || 0) > offsetNum + limitNum
      }
    });
  } catch (error) {
    console.error('Error fetching test history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Finish a timed test
 * POST /api/tests/:id/finish
 */
export async function finishTest(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify test exists and belongs to user
    const { data: test, error: testError } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('id', id)
      .eq('student_id', userId)
      .single();

    if (testError || !test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    if (test.status !== 'active') {
      return res.status(400).json({ error: 'Test is not active' });
    }

    // Update test status to completed
    const { error: updateError } = await supabase
      .from('timed_tests')
      .update({
        status: 'completed',
        finished_at: new Date().toISOString()
      })
      .eq('id', id);

    if (updateError) {
      console.error('Error finishing test:', updateError);
      return res.status(500).json({ error: 'Failed to finish test' });
    }

    // Get final submissions
    const { data: submissions } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', id);

    res.json({
      message: 'Test finished successfully',
      test: {
        id: test.id,
        finished_at: new Date().toISOString(),
        status: 'completed',
        submissions: submissions || []
      }
    });
  } catch (error) {
    console.error('Error finishing test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get ongoing tests for current user
 * GET /api/tests/ongoing
 */
export async function getOngoingTests(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: tests, error } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('student_id', userId)
      .eq('status', 'active')
      .order('started_at', { ascending: false });

    if (error) {
      console.error('Error fetching ongoing tests:', error);
      return res.status(500).json({
        error: 'Failed to fetch ongoing tests',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json({
      tests: tests || []
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}