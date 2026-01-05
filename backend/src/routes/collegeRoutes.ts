import { Router } from 'express';
import { 
  getColleges, 
  createCollege, 
  updateCollege, 
  deleteCollege 
} from '../controllers/collegeController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Public route - anyone can view colleges (needed for registration)
router.get('/', getColleges);

// Admin-only routes
router.post('/', authenticateToken, requireRole(['admin']), createCollege);
router.put('/:id', authenticateToken, requireRole(['admin']), updateCollege);
router.delete('/:id', authenticateToken, requireRole(['admin']), deleteCollege);

export default router;
