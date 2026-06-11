import { Router } from 'express';
import { getMatchedScholarships } from '../controllers/scholarships';
import { verifyStudentToken } from '../middleware/authMiddleware';

const router = Router();

// Protect endpoints with token auth
router.get('/', verifyStudentToken, getMatchedScholarships);

export default router;
