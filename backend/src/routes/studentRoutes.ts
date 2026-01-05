import { Router } from 'express';
import { importStudents, getStudents } from '../controllers/studentController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Protected routes - instructor/admin only
router.get('/', authenticateToken, requireRole(['instructor', 'admin']), getStudents);
router.post('/import', authenticateToken, importStudents);

export default router;
