import { Router } from 'express';
import { requestHint, getHintHistory } from '../controllers/hintController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All hint routes require authentication
router.use(authenticateToken);

// Request AI hint
router.post('/', requestHint);

// Get hint history for an assignment
router.get('/history/:assignmentId', getHintHistory);

export default router;
