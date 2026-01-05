import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getTopics,
  getTopicQuestions,
  getPracticeQuestion,
  submitPracticeSolution,
  getHints,
  getSolution,
  getProgress
} from '../controllers/practiceController';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Topics
router.get('/topics', getTopics);
router.get('/topics/:id/questions', getTopicQuestions);

// Questions
router.get('/questions/:id', getPracticeQuestion);
router.post('/questions/:id/submit', submitPracticeSolution);
router.get('/questions/:id/hints', getHints);
router.get('/questions/:id/solution', getSolution);

// Progress
router.get('/progress', getProgress);

export default router;
