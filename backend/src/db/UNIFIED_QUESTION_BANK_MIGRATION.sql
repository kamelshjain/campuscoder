-- ============================================
-- UNIFIED Question Bank Database Migration
-- Run this COMPLETE script in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id UUID REFERENCES colleges(id) ON DELETE CASCADE,
  difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  finished_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'expired')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 3. TIMED TEST SUBMISSIONS TABLE (CORRECTED)
-- ============================================
CREATE TABLE IF NOT EXISTS timed_test_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES timed_tests(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES question_bank(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  test_results JSONB DEFAULT '[]'::jsonb,
  passed BOOLEAN DEFAULT false,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_id, question_id)
);

-- ============================================
-- 4. TEST ANALYSIS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS test_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES timed_tests(id) ON DELETE CASCADE,
  overall_analysis TEXT,
  overall_score INTEGER,
  strengths JSONB DEFAULT '[]'::jsonb,
  improvements JSONB DEFAULT '[]'::jsonb,
  tips JSONB DEFAULT '[]'::jsonb,
  question_feedback JSONB DEFAULT '[]'::jsonb,
  recommended_focus JSONB DEFAULT '[]'::jsonb,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_id)
);

-- ============================================
-- 5. CREATE INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_question_bank_college_id ON question_bank(college_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_difficulty ON question_bank(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_question_bank_language ON question_bank(language);
CREATE INDEX IF NOT EXISTS idx_question_bank_created_by ON question_bank(created_by);

CREATE INDEX IF NOT EXISTS idx_timed_tests_student_id ON timed_tests(student_id);
CREATE INDEX IF NOT EXISTS idx_timed_tests_college_id ON timed_tests(college_id);
CREATE INDEX IF NOT EXISTS idx_timed_tests_status ON timed_tests(status);
CREATE INDEX IF NOT EXISTS idx_timed_tests_expires_at ON timed_tests(expires_at);

CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_test_id ON timed_test_submissions(test_id);
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_question_id ON timed_test_submissions(question_id);

CREATE INDEX IF NOT EXISTS idx_test_analysis_test_id ON test_analysis(test_id);

-- ============================================
-- 6. ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE timed_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE timed_test_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_analysis ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 7. RLS POLICIES - QUESTION BANK
-- ============================================

-- Instructors and admins can view questions from their college
CREATE POLICY "Instructors and admins can view questions from their college"
  ON question_bank FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
      AND (users.college_id = question_bank.college_id OR users.role = 'admin')
    )
  );

-- Instructors and admins can insert questions
CREATE POLICY "Instructors and admins can insert questions"
  ON question_bank FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Instructors and admins can update their own questions
CREATE POLICY "Instructors and admins can update their own questions"
  ON question_bank FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
      AND (users.id = question_bank.created_by OR users.role = 'admin')
    )
  );

-- Instructors and admins can delete their own questions
CREATE POLICY "Instructors and admins can delete their own questions"
  ON question_bank FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
      AND (users.id = question_bank.created_by OR users.role = 'admin')
    )
  );

-- ============================================
-- 8. RLS POLICIES - TIMED TESTS
-- ============================================

-- Students can view their own tests
CREATE POLICY "Students can view their own tests"
  ON timed_tests FOR SELECT
  USING (auth.uid() = student_id);

-- Instructors and admins can view tests from their college
CREATE POLICY "Instructors and admins can view tests from their college"
  ON timed_tests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u1
      JOIN users u2 ON u2.id = timed_tests.student_id
      WHERE u1.id = auth.uid()
      AND u1.role IN ('instructor', 'admin')
      AND (u1.college_id = u2.college_id OR u1.role = 'admin')
    )
  );

-- Students can insert their own tests
CREATE POLICY "Students can insert their own tests"
  ON timed_tests FOR INSERT
  WITH CHECK (auth.uid() = student_id);

-- Students can update their own tests
CREATE POLICY "Students can update their own tests"
  ON timed_tests FOR UPDATE
  USING (auth.uid() = student_id);

-- ============================================
-- 9. RLS POLICIES - TIMED TEST SUBMISSIONS
-- ============================================

-- Students can view their own submissions
CREATE POLICY "Students can view their own test submissions"
  ON timed_test_submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM timed_tests
      WHERE timed_tests.id = timed_test_submissions.test_id
      AND timed_tests.student_id = auth.uid()
    )
  );

-- Instructors can view submissions from their college
CREATE POLICY "Instructors and admins can view test submissions from their college"
  ON timed_test_submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u1
      JOIN timed_tests tt ON tt.id = timed_test_submissions.test_id
      JOIN users u2 ON u2.id = tt.student_id
      WHERE u1.id = auth.uid()
      AND u1.role IN ('instructor', 'admin')
      AND (u1.college_id = u2.college_id OR u1.role = 'admin')
    )
  );

-- Students can insert their own submissions
CREATE POLICY "Students can insert their own test submissions"
  ON timed_test_submissions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM timed_tests
      WHERE timed_tests.id = timed_test_submissions.test_id
      AND timed_tests.student_id = auth.uid()
    )
  );

-- Students can update their own submissions (for upsert)
CREATE POLICY "Students can update their own test submissions"
  ON timed_test_submissions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM timed_tests
      WHERE timed_tests.id = timed_test_submissions.test_id
      AND timed_tests.student_id = auth.uid()
    )
  );

-- ============================================
-- 10. RLS POLICIES - TEST ANALYSIS
-- ============================================

-- Students can view their own analysis
CREATE POLICY "Students can view their own test analysis"
  ON test_analysis FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM timed_tests
      WHERE timed_tests.id = test_analysis.test_id
      AND timed_tests.student_id = auth.uid()
    )
  );

-- Instructors can view analysis from their college
CREATE POLICY "Instructors and admins can view test analysis from their college"
  ON test_analysis FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users u1
      JOIN timed_tests tt ON tt.id = test_analysis.test_id
      JOIN users u2 ON u2.id = tt.student_id
      WHERE u1.id = auth.uid()
      AND u1.role IN ('instructor', 'admin')
      AND (u1.college_id = u2.college_id OR u1.role = 'admin')
    )
  );

-- System can insert analysis (via service role)
CREATE POLICY "System can insert test analysis"
  ON test_analysis FOR INSERT
  WITH CHECK (true);

-- System can update analysis (via service role)
CREATE POLICY "System can update test analysis"
  ON test_analysis FOR UPDATE
  USING (true);

-- ============================================
-- 11. HELPER FUNCTION - AUTO EXPIRE TESTS
-- ============================================
CREATE OR REPLACE FUNCTION expire_timed_tests()
RETURNS void AS $$
BEGIN
  UPDATE timed_tests
  SET status = 'expired'
  WHERE status = 'active'
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- MIGRATION COMPLETE
-- ============================================
-- Verify tables were created:
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND table_name IN ('question_bank', 'timed_tests', 'timed_test_submissions', 'test_analysis');
