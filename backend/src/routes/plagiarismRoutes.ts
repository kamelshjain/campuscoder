import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { analyzePlagiarism, getPlagiarismResults } from '../controllers/plagiarismController';

const router = Router();

// All plagiarism routes require authentication
router.use(authenticateToken);

// Analyze submissions for plagiarism
router.post('/analyze', analyzePlagiarism);

// Get plagiarism results for an assignment
router.get('/results/:assignmentId', getPlagiarismResults);

export default router;
