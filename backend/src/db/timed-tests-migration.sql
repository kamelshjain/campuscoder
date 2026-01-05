-- Timed Tests Migration
-- Run this script in your Supabase SQL Editor

-- Timed tests table
CREATE TABLE IF NOT EXISTS timed_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  questions JSONB NOT NULL, -- Array of selected questions with their IDs
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  finished_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'expired')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Timed test submissions table
CREATE TABLE IF NOT EXISTS timed_test_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES timed_tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  test_results JSONB DEFAULT '[]'::jsonb,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_id, question_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_timed_tests_student_id ON timed_tests(student_id);
CREATE INDEX IF NOT EXISTS idx_timed_tests_status ON timed_tests(status);
CREATE INDEX IF NOT EXISTS idx_timed_tests_expires_at ON timed_tests(expires_at);
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_test_id ON timed_test_submissions(test_id);
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_question_id ON timed_test_submissions(question_id);

-- Function to auto-expire tests
CREATE OR REPLACE FUNCTION expire_timed_tests()
RETURNS void AS $$
BEGIN
  UPDATE timed_tests
  SET status = 'expired'
  WHERE status = 'active'
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Optional: Create a scheduled job to run the expiry function
-- Note: This requires pg_cron extension which may not be available in all Supabase plans
-- Alternatively, handle expiry checks in the application layer
