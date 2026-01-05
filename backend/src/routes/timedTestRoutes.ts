import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  startTimedTest,
  getActiveTest,
  getTestById,
  submitQuestion,
  finishTest,
  getTestResults,
  getTestHistory,
  getOngoingTests
} from '../controllers/timedTestController';
import {
  compileCode,
  runVisibleTests,
  runSampleTests,
  runCustomInput,
  submitFinalTests,
  submitAllTests,
  cancelExecution
} from '../controllers/executionController';
import {
  getQuestionAnalysis,
  checkAnalysisAvailable
} from '../controllers/questionAnalysisController';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Start a new timed test
router.post('/start', startTimedTest);

// Get ongoing tests
router.get('/ongoing', getOngoingTests);

// Get active test for current user
router.get('/active', getActiveTest);

// Get test history
router.get('/history', getTestHistory);

// Get test results
router.get('/:id/results', getTestResults);

// Get specific test by ID
router.get('/:id', getTestById);

// Submit code for a question
router.post('/:id/submit-question', submitQuestion);

// Enhanced execution endpoints
router.post('/:id/compile', compileCode);
router.post('/:id/run-visible', runVisibleTests); // LeetCode-style: run visible tests only
router.post('/:id/submit-final', submitFinalTests); // LeetCode-style: run all tests
router.post('/:id/run-sample', runSampleTests); // Legacy
router.post('/:id/run-custom', runCustomInput);
router.post('/:id/submit-all', submitAllTests); // Legacy
router.post('/:id/cancel', cancelExecution);

// Finish a test
router.post('/:id/finish', finishTest);

// AI Analysis endpoints
router.post('/:id/questions/:questionId/analyze', getQuestionAnalysis);
router.get('/:id/analysis-available', checkAnalysisAvailable);

export default router;
