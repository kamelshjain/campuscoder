import { Router } from 'express';
import {
  getAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  getAssignmentStatistics
} from '../controllers/assignmentController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Public routes (authenticated users)
router.get('/', authenticateToken, getAssignments);
router.get('/:id', authenticateToken, getAssignmentById);

// Instructor-only routes
router.get('/:id/statistics', authenticateToken, requireRole(['instructor', 'admin']), getAssignmentStatistics);
router.post('/', authenticateToken, requireRole(['instructor', 'admin']), createAssignment);
router.put('/:id', authenticateToken, requireRole(['instructor', 'admin']), updateAssignment);

export default router;
