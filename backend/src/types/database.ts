// Database types for Campus Coder

export type UserRole = 'student' | 'instructor' | 'admin';
export type SubmissionStatus = 'draft' | 'submitted';

export interface College {
  id: string;
  name: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  college_id: string | null;
  created_at: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  language: string;
  test_cases: TestCase[];
  created_by: string | null;
  created_at: string;
}

export interface TestCase {
  input: string;
  expected_output: string;
  description?: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  code: string;
  status: SubmissionStatus;
  test_results: TestResult[];
  submitted_at: string;
}

export interface TestResult {
  test_case_id: number;
  passed: boolean;
  actual_output: string;
  expected_output: string;
  error?: string;
}

export interface CodeDraft {
  id: string;
  assignment_id: string;
  student_id: string;
  code: string;
  updated_at: string;
}

export interface HintRequest {
  id: string;
  student_id: string;
  assignment_id: string;
  code_snapshot: string;
  hints: string[];
  confidence: number;
  created_at: string;
}

// Question Bank types
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type TimedTestStatus = 'active' | 'completed' | 'expired';

export interface QuestionBank {
  id: string;
  title: string;
  question: string;
  difficulty_level: DifficultyLevel;
  language: string;
  test_cases: TestCase[];
  college_id: string | null;
  created_by: string | null;
  created_at: string;
}

export interface TimedTest {
  id: string;
  student_id: string;
  difficulty_level: DifficultyLevel;
  questions: QuestionBank[];
  start_time: string;
  end_time: string;
  submitted_at: string | null;
  status: TimedTestStatus;
  score: number;
}

export interface TestSubmission {
  id: string;
  test_id: string;
  question_id: string;
  code: string;
  test_results: TestResult[];
  passed: boolean;
  submitted_at: string;
}

export interface TestAnalysis {
  id: string;
  test_id: string;
  overall_analysis: string | null;
  overall_score: number | null;
  strengths: string[];
  improvements: string[];
  tips: string[];
  question_feedback: QuestionFeedback[];
  recommended_focus: string[];
  generated_at: string;
}

export interface QuestionFeedback {
  question_id: string;
  question_title: string;
  passed: boolean;
  feedback: string;
  score: number;
}
