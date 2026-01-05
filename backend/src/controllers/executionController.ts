import { Request, Response } from 'express';
import { compileService } from '../services/compileService';
import { testEvaluator } from '../services/testEvaluator';
import { supabase } from '../lib/supabase';
import { pistonService } from '../services/pistonService';

/**
 * Execution Controller
 * Handles various code execution modes
 */

/**
 * Compile code only (syntax check)
 * POST /api/tests/:testId/compile
 */
export const compileCode = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, language } = req.body;
    const userId = (req as any).user.id;

    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    // Quick validation first
    const quickCheck = compileService.quickValidate(code, language || 'java');
    if (!quickCheck.valid) {
      return res.json({
        success: false,
        message: 'Quick validation failed',
        errors: quickCheck.errors
      });
    }

    // Full compilation check
    const result = await compileService.checkSyntax(code, language || 'java');

    res.json(result);
  } catch (error) {
    console.error('Compile error:', error);
    res.status(500).json({
      error: 'Failed to compile code',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Run code with visible test cases only (LeetCode-style)
 * POST /api/tests/:testId/run-visible
 */
export const runVisibleTests = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, questionId } = req.body;
    const userId = (req as any).user.id;

    if (!code || !questionId) {
      return res.status(400).json({ error: 'Code and questionId are required' });
    }

    // Get question with visible test cases
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('visible_test_cases, language')
      .eq('id', questionId)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const visibleTests = question.visible_test_cases || [];

    if (visibleTests.length === 0) {
      return res.json({
        message: 'No visible test cases available',
        visibleTests: [],
        allVisiblePassed: true,
        compilationError: null
      });
    }

    // Run only visible tests
    const results = await testEvaluator.evaluateCode(
      code,
      question.language,
      visibleTests
    );

    // Check for compilation errors
    const compilationError = results.executionError || 
      (results.testResults.length > 0 && results.testResults[0].error) || 
      null;

    res.json({
      visibleTests: results.testResults.map(r => ({
        passed: r.passed,
        input: r.input,
        expected: r.expected,
        actual: r.actual,
        error: r.error
      })),
      allVisiblePassed: results.allPassed,
      compilationError,
      message: compilationError 
        ? 'Compilation failed' 
        : `Visible Tests: ${results.passedTests}/${results.totalTests} passed`
    });
  } catch (error) {
    console.error('Run visible tests error:', error);
    res.status(500).json({
      error: 'Failed to run visible tests',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Run code with sample test cases only (legacy endpoint)
 * POST /api/tests/:testId/run-sample
 */
export const runSampleTests = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, questionId } = req.body;
    const userId = (req as any).user.id;

    if (!code || !questionId) {
      return res.status(400).json({ error: 'Code and questionId are required' });
    }

    // Get question with test cases
    // Note: Using test_cases field since sample_test_cases column doesn't exist yet
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('test_cases, language')
      .eq('id', questionId)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Filter for visible test cases only
    const sampleTests = (question.test_cases || []).filter((tc: any) => !tc.is_hidden);

    if (sampleTests.length === 0) {
      return res.json({
        message: 'No sample test cases available',
        results: []
      });
    }

    // Run only sample tests
    const results = await testEvaluator.evaluateCode(
      code,
      question.language,
      sampleTests
    );

    // Mark results as sample tests
    const enhancedResults = results.testResults.map(r => ({
      ...r,
      isSample: true
    }));

    res.json({
      totalTests: results.totalTests,
      passedTests: results.passedTests,
      failedTests: results.failedTests,
      score: results.score,
      testResults: enhancedResults,
      message: `Sample Tests: ${results.passedTests}/${results.totalTests} passed`
    });
  } catch (error) {
    console.error('Run sample error:', error);
    res.status(500).json({
      error: 'Failed to run sample tests',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Run code with custom input
 * POST /api/tests/:testId/run-custom
 */
export const runCustomInput = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, input, language } = req.body;
    const userId = (req as any).user.id;

    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    // Ensure input is a string
    const inputString = typeof input === 'string' ? input : (input ? String(input) : '');

    // Execute code with custom input using Piston (faster!)
    const result = await pistonService.executeCode(
      code,
      language || 'java',
      inputString
    );

    res.json({
      output: result.stdout,
      error: result.stderr || result.error,
      status: result.status,
      executionTime: result.time,
      memory: result.memory
    });
  } catch (error) {
    console.error('Run custom error:', error);
    res.status(500).json({
      error: 'Failed to run code with custom input',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Submit code and run all test cases (visible + hidden) - LeetCode-style
 * POST /api/tests/:testId/submit-final
 */
export const submitFinalTests = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, questionId } = req.body;
    const userId = (req as any).user.id;

    if (!code || !questionId) {
      return res.status(400).json({ error: 'Code and questionId are required' });
    }

    // Get question with visible and hidden test cases
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('visible_test_cases, hidden_test_cases, language')
      .eq('id', questionId)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const visibleTests = question.visible_test_cases || [];
    const hiddenTests = question.hidden_test_cases || [];
    const allTests = [...visibleTests, ...hiddenTests];

    if (allTests.length === 0) {
      return res.status(400).json({ error: 'No test cases available' });
    }

    // Run all tests
    const results = await testEvaluator.evaluateCode(
      code,
      question.language,
      allTests
    );

    // Separate visible and hidden results
    const visibleResults = results.testResults.slice(0, visibleTests.length);
    const hiddenResults = results.testResults.slice(visibleTests.length);

    const visiblePassed = visibleResults.filter(r => r.passed).length;
    const hiddenPassed = hiddenResults.filter(r => r.passed).length;

    // Save submission with new fields (no user_id - tracked via test_id)
    const { error: submissionError } = await supabase
      .from('timed_test_submissions')
      .upsert({
        test_id: testId,
        question_id: questionId,
        code,
        test_results: results.testResults,
        score: results.score,
        passed: results.allPassed,
        visible_tests_passed: visiblePassed,
        visible_tests_total: visibleTests.length,
        hidden_tests_passed: hiddenPassed,
        hidden_tests_total: hiddenTests.length,
        is_final_submission: true,
        submitted_at: new Date().toISOString()
      });

    if (submissionError) {
      console.error('Error saving submission:', submissionError);
    }

    res.json({
      visibleTests: visibleTests.length,
      visiblePassed,
      hiddenTests: hiddenTests.length,
      hiddenPassed,
      totalScore: results.score,
      allPassed: results.allPassed,
      message: `Final Submission: ${results.passedTests}/${results.totalTests} tests passed (${results.score}%)`
    });
  } catch (error) {
    console.error('Submit final error:', error);
    res.status(500).json({
      error: 'Failed to submit code',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Submit code and run all test cases (legacy endpoint)
 * POST /api/tests/:testId/submit-all
 */
export const submitAllTests = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { code, questionId } = req.body;
    const userId = (req as any).user.id;

    if (!code || !questionId) {
      return res.status(400).json({ error: 'Code and questionId are required' });
    }

    // Get question with all test cases
    // Note: Using test_cases field since sample_test_cases/hidden_test_cases columns don't exist yet
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('test_cases, language')
      .eq('id', questionId)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Use all test cases (until migration adds sample/hidden split)
    const allTests = question.test_cases || [];
    const sampleTests = allTests; // Treat all as samples for now

    if (allTests.length === 0) {
      return res.status(400).json({ error: 'No test cases available' });
    }

    // Run all tests
    const results = await testEvaluator.evaluateCode(
      code,
      question.language,
      allTests
    );

    // Mark which tests are samples (show details) vs hidden (show only pass/fail)
    const enhancedResults = results.testResults.map((r, idx) => ({
      ...r,
      isSample: idx < sampleTests.length,
      // Hide details for hidden tests
      input: idx < sampleTests.length ? r.input : undefined,
      expected: idx < sampleTests.length ? r.expected : undefined,
      actual: idx < sampleTests.length ? r.actual : undefined
    }));

    // Save submission (no user_id - tracked via test_id)
    const { error: submissionError } = await supabase
      .from('timed_test_submissions')
      .upsert({
        test_id: testId,
        question_id: questionId,
        code,
        test_results: enhancedResults,
        score: results.score,
        passed: results.allPassed,
        submitted_at: new Date().toISOString()
      });

    if (submissionError) {
      console.error('Error saving submission:', submissionError);
    }

    res.json({
      totalTests: results.totalTests,
      passedTests: results.passedTests,
      failedTests: results.failedTests,
      score: results.score,
      allPassed: results.allPassed,
      testResults: enhancedResults,
      message: `All Tests: ${results.passedTests}/${results.totalTests} passed (${results.score}%)`
    });
  } catch (error) {
    console.error('Submit all error:', error);
    res.status(500).json({
      error: 'Failed to submit code',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Cancel running execution
 * POST /api/tests/:testId/cancel
 */
export const cancelExecution = async (req: Request, res: Response) => {
  try {
    const { id: testId } = req.params; // Route uses :id, not :testId
    const { submissionToken } = req.body;

    // Note: Judge0 doesn't support cancellation directly
    // This is a placeholder for future implementation
    // Could implement timeout or queue management

    res.json({
      message: 'Execution cancellation requested',
      note: 'Execution will timeout automatically after 10 seconds'
    });
  } catch (error) {
    console.error('Cancel execution error:', error);
    res.status(500).json({
      error: 'Failed to cancel execution',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
