import dotenv from 'dotenv';
// Load environment variables FIRST before any other imports
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import collegeRoutes from './routes/collegeRoutes';
import executeRoutes from './routes/executeRoutes';
import assignmentRoutes from './routes/assignmentRoutes';
import hintRoutes from './routes/hintRoutes';
import submissionRoutes from './routes/submissionRoutes';
import plagiarismRoutes from './routes/plagiarismRoutes';
import studentRoutes from './routes/studentRoutes';
import questionRoutes from './routes/questionRoutes';
import timedTestRoutes from './routes/timedTestRoutes';
import analysisRoutes from './routes/analysisRoutes';
import practiceRoutes from './routes/practiceRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import gamificationRoutes from './routes/gamificationRoutes';
import discussionRoutes from './routes/discussionRoutes';

export const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'ok', 
    message: 'Campus Coder API is running',
    timestamp: new Date().toISOString()
  });
});

// Auth routes
app.use('/api/auth', authRoutes);

// College routes
app.use('/api/colleges', collegeRoutes);

// Execute routes
app.use('/api/execute', executeRoutes);

// Assignment routes
app.use('/api/assignments', assignmentRoutes);

// Hint routes
app.use('/api/hints', hintRoutes);

// Submission routes
app.use('/api/submissions', submissionRoutes);

// Plagiarism routes
app.use('/api/plagiarism', plagiarismRoutes);

// Student routes
app.use('/api/students', studentRoutes);

// Question bank routes
app.use('/api/questions', questionRoutes);

// Timed test routes
app.use('/api/tests', timedTestRoutes);

// Analysis routes
app.use('/api/tests', analysisRoutes);

// Practice routes
app.use('/api/practice', practiceRoutes);

// Analytics routes
app.use('/api/analytics', analyticsRoutes);

// Gamification routes
app.use('/api/gamification', gamificationRoutes);

// Discussion routes
app.use('/api/discussions', discussionRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
