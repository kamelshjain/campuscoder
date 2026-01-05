import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  generateAnalysis,
  getAnalysis,
  getAnalysisHistory,
  getPerformanceTrends
} from '../controllers/analysisController';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Generate analysis for a test
router.post('/:id/generate-analysis', generateAnalysis);

// Get analysis for a specific test
router.get('/:id/analysis', getAnalysis);

// Get analysis history
router.get('/analysis/history', getAnalysisHistory);

// Get performance trends
router.get('/analysis/trends', getPerformanceTrends);

export default router;
