import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  createSubmission,
  getSubmissionsByAssignment,
  getSubmissionById
} from '../controllers/submissionController';

const router = Router();

// All submission routes require authentication
router.use(authenticateToken);

// Create a new submission
router.post('/', createSubmission);

// Get submissions for an assignment
router.get('/assignment/:assignmentId', getSubmissionsByAssignment);

// Get a specific submission
router.get('/:id', getSubmissionById);

export default router;
