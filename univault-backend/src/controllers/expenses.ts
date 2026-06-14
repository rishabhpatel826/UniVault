import type { Response } from 'express';
import type { AuthRequest } from '../middleware/authMiddleware';
import { User } from '../models/User';
import { Expense } from '../models/Expense';
import { GoogleGenAI } from '@google/genai';

// Initialize Gemini SDK client helper
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// POST /
export const addExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, category, date, description, title } = req.body;
    const firebaseUid = req.user?.firebaseUid || req.user?.firebaseId;

    if (!firebaseUid) {
      res.status(401).json({ success: false, message: 'Unauthorized: User missing from token payload' });
      return;
    }

    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      res.status(400).json({ success: false, message: 'Invalid expense amount' });
      return;
    }

    if (!category || !title) {
      res.status(400).json({ success: false, message: 'Category and title are required' });
      return;
    }

    // 1. Fetch User document to ensure they exist and map their database _id
    const student = await User.findOne({ firebaseUid });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student user document not found' });
      return;
    }

    // 2. Create the Expense document linking it to user
    const newExpense = await Expense.create({
      userId: student._id,
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      date: date || new Date(),
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Expense logged successfully in database',
      data: newExpense,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to log database expense',
      error: error.message,
    });
  }
};

// GET /summary
export const getExpenseSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const firebaseUid = req.user?.firebaseUid || req.user?.firebaseId;

    if (!firebaseUid) {
      res.status(401).json({ success: false, message: 'Unauthorized: User missing from token payload' });
      return;
    }

    // 1. Find User to fetch their configured monthly budget limit
    const student = await User.findOne({ firebaseUid });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student user document not found' });
      return;
    }

    const budgetLimit = student.monthlyBudgetLimit || 20000;

    // 2. Fetch expenses from DB belonging to this user
    const expenses = await Expense.find({ userId: student._id });
    const totalSpent = expenses.reduce((sum, tx) => sum + tx.amount, 0);
    const remainingBalance = budgetLimit - totalSpent;

    // Burn rate calculation
    const now = new Date();
    const currentDay = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    
    const monthPercentageElapsed = currentDay / daysInMonth;
    const budgetPercentageSpent = budgetLimit > 0 ? totalSpent / budgetLimit : 0;

    const burnRatePercentage = monthPercentageElapsed > 0 
      ? Math.round((budgetPercentageSpent / monthPercentageElapsed) * 100)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        budgetLimit,
        totalSpent,
        remainingBalance,
        daysPassed: currentDay,
        totalDaysInMonth: daysInMonth,
        monthPercentageElapsed: Math.round(monthPercentageElapsed * 100),
        budgetPercentageSpent: Math.round(budgetPercentageSpent * 100),
        burnRatePercentage,
        status: burnRatePercentage > 100 ? 'Warning' : 'Safe',
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to compute database expense summary metrics',
      error: error.message,
    });
  }
};

// GET /ai-advice
export const getAiAdvice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const firebaseUid = req.user?.firebaseUid || req.user?.firebaseId;

    if (!firebaseUid) {
      res.status(401).json({ success: false, message: 'Unauthorized: User missing from token payload' });
      return;
    }

    // 1. Fetch Student User details
    const student = await User.findOne({ firebaseUid });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student user document not found' });
      return;
    }

    const budgetLimit = student.monthlyBudgetLimit || 20000;

    // 2. Fetch recent student transactions
    const expenses = await Expense.find({ userId: student._id })
      .sort({ date: -1 })
      .limit(10);

    const totalSpent = expenses.reduce((sum, tx) => sum + tx.amount, 0);
    const remainingBalance = budgetLimit - totalSpent;

    // 3. Formulate transactions text representation for prompt payload
    const transactionsString = expenses
      .map(t => `- [${new Date(t.date).toISOString().split('T')[0]}] Category: ${t.category}, Amount: INR ${t.amount}, Title: "${t.title}"`)
      .join('\n');

    const userPrompt = 
      `User Monthly Budget Limit: INR ${budgetLimit}\n` +
      `Total Spent: INR ${totalSpent}\n` +
      `Remaining Balance: INR ${remainingBalance}\n` +
      `Transactions:\n${transactionsString || 'No transactions logged yet.'}`;

    const systemInstruction = 
      "You are a realistic, friendly financial companion for a college student named UniVault AI. " +
      "Look at their budget limit, remaining balance, and expense categories. " +
      "Highlight any alarming burn rates (spending too fast too early). " +
      "Give 2 highly concise, actionable, and witty tips. " +
      "Speak like a helpful peer, not a generic banking system. " +
      "Keep the total response under 100 words.";

    const gemini = getGeminiClient();

    if (!gemini) {
      // Fallback budget advisor advice if API client is not configured
      const fallbackAdvice = 
        `Hey there! Looks like you spent ₹${totalSpent} of your ₹${budgetLimit} budget. ` +
        `At this speed, you might run short by next week. ` +
        `Tips: 1. Keep food spends low by using your campus dining mess cards. ` +
        `2. Opt for metro commutes instead of ride-sharing cabs. Let's keep it safe!`;

      res.status(200).json({
        success: true,
        mocked: true,
        advice: fallbackAdvice,
      });
      return;
    }

    // Call official Google Gen AI SDK utilizing gemini-2.5-flash
    const response = await gemini.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User Profile & Expense Metrics:\n${userPrompt}`,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    res.status(200).json({
      success: true,
      advice: response.text || 'Keep an eye on those food bills, student!',
    });
  } catch (error: any) {
    // Robust Error Handling Fallback
    console.error('Gemini external api error: ', error);
    const errorFallbackAdvice = 
      `UniVault AI companion here! Your total monthly spending is tracked. ` +
      `Make sure to monitor your Entertainment and Travel expenses this week to keep within safety limits!`;

    res.status(200).json({
      success: true,
      mocked: true,
      advice: errorFallbackAdvice,
    });
  }
};
