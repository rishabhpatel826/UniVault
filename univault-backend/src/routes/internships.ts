import { Router } from 'express';
import { getInternships, updateInternshipStatus } from '../controllers/internships';
import { verifyStudentToken } from '../middleware/authMiddleware';

const router = Router();

// Protect endpoints with token auth
router.get('/', verifyStudentToken, getInternships);
router.put('/:id/status', verifyStudentToken, updateInternshipStatus);

export default router;
