import express from 'express';
import {
  getUserProfile,
  getLeaderboard,
  getAllBadges,
  getDailyChallenge,
  completeChallenge,
  getPointHistory
} from '../controllers/gamificationController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// User profile and points
router.get('/profile', getUserProfile);
router.get('/points/history', getPointHistory);

// Leaderboard
router.get('/leaderboard', getLeaderboard);

// Badges
router.get('/badges', getAllBadges);

// Daily challenges
router.get('/daily-challenge', getDailyChallenge);
router.post('/complete-challenge', completeChallenge);

export default router;
