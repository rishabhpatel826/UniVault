import { Router } from 'express';
import { addExpense, getExpenseSummary, getAiAdvice } from '../controllers/expenses';
import { verifyStudentToken } from '../middleware/authMiddleware';

const router = Router();

// Protect endpoints with token auth
router.post('/', verifyStudentToken, addExpense);
router.get('/summary', verifyStudentToken, getExpenseSummary);
router.get('/ai-advice', verifyStudentToken, getAiAdvice);

export default router;
