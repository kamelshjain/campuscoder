import express from 'express';
import {
  getDiscussions,
  getDiscussion,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  voteDiscussion,
  addComment,
  voteComment,
  pinDiscussion,
  reportDiscussion
} from '../controllers/discussionController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Discussion CRUD
router.get('/question/:questionId', getDiscussions);
router.get('/:id', getDiscussion);
router.post('/', createDiscussion);
router.put('/:id', updateDiscussion);
router.delete('/:id', deleteDiscussion);

// Voting
router.post('/:id/vote', voteDiscussion);
router.post('/comments/:commentId/vote', voteComment);

// Comments
router.post('/:id/comments', addComment);

// Moderation
router.post('/:id/pin', pinDiscussion);
router.post('/:id/report', reportDiscussion);

export default router;
