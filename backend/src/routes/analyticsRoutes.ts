import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getAnalyticsDashboard,
  getPerformanceOverTime,
  getWeakAreas,
  getPeerComparison,
  trackActivity
} from '../controllers/analyticsController';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Analytics endpoints
router.get('/dashboard', getAnalyticsDashboard);
router.get('/performance', getPerformanceOverTime);
router.get('/weak-areas', getWeakAreas);
router.get('/comparison', getPeerComparison);
router.post('/track', trackActivity);

export default router;
