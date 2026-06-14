import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import scholarshipRouter from './routes/scholarships';
import expenseRouter from './routes/expenses';
import internshipRouter from './routes/internships';

import authRouter from './routes/auth';

// Configure environment variables
dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());

// Parse incoming request payloads
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routing Prefix Declarations
app.use('/api/auth', authRouter);
app.use('/api/scholarships', scholarshipRouter);
app.use('/api/expenses', expenseRouter);
app.use('/api/internships', internshipRouter);

// Base health checking endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'UniVault Backend Server',
  });
});

// Fallback Route NotFound handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

export default app;
