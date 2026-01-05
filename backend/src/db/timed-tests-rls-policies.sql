-- Row Level Security Policies for Timed Tests
-- Run this script in your Supabase SQL Editor after running timed-tests-migration.sql

-- Enable RLS on timed_tests table
ALTER TABLE timed_tests ENABLE ROW LEVEL SECURITY;

-- Enable RLS on timed_test_submissions table
ALTER TABLE timed_test_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Students can view their own tests
CREATE POLICY "Students can view their own tests"
ON timed_tests
FOR SELECT
TO authenticated
USING (
  student_id = auth.uid()
);

-- Policy: Students can create their own tests
CREATE POLICY "Students can create their own tests"
ON timed_tests
FOR INSERT
TO authenticated
WITH CHECK (
  student_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'student'
  )
);

-- Policy: Students can update their own tests (for finishing)
CREATE POLICY "Students can update their own tests"
ON timed_tests
FOR UPDATE
TO authenticated
USING (student_id = auth.uid())
WITH CHECK (student_id = auth.uid());

-- Policy: Instructors can view tests from their college
CREATE POLICY "Instructors can view tests from their college"
ON timed_tests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role IN ('instructor', 'admin')
    AND college_id = timed_tests.college_id
  )
);

-- Policy: Students can view their own submissions
CREATE POLICY "Students can view their own submissions"
ON timed_test_submissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM timed_tests
    WHERE id = timed_test_submissions.test_id
    AND student_id = auth.uid()
  )
);

-- Policy: Students can create submissions for their own tests
CREATE POLICY "Students can create submissions for their own tests"
ON timed_test_submissions
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM timed_tests
    WHERE id = timed_test_submissions.test_id
    AND student_id = auth.uid()
    AND status = 'active'
  )
);

-- Policy: Students can update their own submissions
CREATE POLICY "Students can update their own submissions"
ON timed_test_submissions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM timed_tests
    WHERE id = timed_test_submissions.test_id
    AND student_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM timed_tests
    WHERE id = timed_test_submissions.test_id
    AND student_id = auth.uid()
  )
);

-- Policy: Instructors can view submissions from their college
CREATE POLICY "Instructors can view submissions from their college"
ON timed_test_submissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM timed_tests t
    JOIN users u ON u.id = auth.uid()
    WHERE t.id = timed_test_submissions.test_id
    AND u.role IN ('instructor', 'admin')
    AND u.college_id = t.college_id
  )
);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON timed_tests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON timed_test_submissions TO authenticated;
