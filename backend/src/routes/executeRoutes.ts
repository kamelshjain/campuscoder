import { Router } from 'express';
import { executeCode } from '../controllers/executeController';

const router = Router();

/**
 * POST /api/execute
 * Execute code using Judge0
 * Body: { code: string, language: string, stdin?: string }
 */
router.post('/', executeCode);

export default router;
