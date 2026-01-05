import { Router } from 'express';
import multer from 'multer';
import {
  uploadQuestions,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  getQuestionStats,
  testQuestionCode
} from '../controllers/questionController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Instructor/Admin only routes
router.post('/upload', authenticateToken, requireRole(['instructor', 'admin']), upload.single('file'), uploadQuestions);
router.post('/generate', authenticateToken, requireRole(['instructor', 'admin']), async (req, res) => {
  const { generateQuestions } = await import('../controllers/questionController');
  return generateQuestions(req, res);
});
router.get('/stats', authenticateToken, requireRole(['instructor', 'admin']), getQuestionStats);
router.get('/', authenticateToken, requireRole(['instructor', 'admin']), getQuestions);
router.get('/:id', authenticateToken, requireRole(['instructor', 'admin']), getQuestionById);
router.put('/:id', authenticateToken, requireRole(['instructor', 'admin']), updateQuestion);
router.delete('/:id', authenticateToken, requireRole(['instructor', 'admin']), deleteQuestion);

// Test code against question (available to all authenticated users)
router.post('/:id/test', authenticateToken, testQuestionCode);

export default router;
