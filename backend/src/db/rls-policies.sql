-- Row Level Security (RLS) Policies for Campus Coder
-- Run this script AFTER schema.sql in your Supabase SQL Editor

-- Enable RLS on all tables
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE hint_requests ENABLE ROW LEVEL SECURITY;

-- Colleges policies
-- Anyone can read colleges (needed for registration)
CREATE POLICY "Anyone can read colleges"
  ON colleges FOR SELECT
  USING (true);

-- Only admins can insert/update/delete colleges
CREATE POLICY "Admins can manage colleges"
  ON colleges FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Users policies
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

-- Instructors and admins can read all users
CREATE POLICY "Instructors and admins can read all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Service role can insert users (for registration)
CREATE POLICY "Service can insert users"
  ON users FOR INSERT
  WITH CHECK (true);

-- Assignments policies
-- Everyone can read assignments
CREATE POLICY "Anyone can read assignments"
  ON assignments FOR SELECT
  USING (true);

-- Only instructors and admins can create assignments
CREATE POLICY "Instructors can create assignments"
  ON assignments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Only instructors and admins can update/delete assignments
CREATE POLICY "Instructors can manage assignments"
  ON assignments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Submissions policies
-- Students can read their own submissions
CREATE POLICY "Students can read own submissions"
  ON submissions FOR SELECT
  USING (auth.uid() = student_id);

-- Instructors and admins can read all submissions
CREATE POLICY "Instructors can read all submissions"
  ON submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Students can create their own submissions
CREATE POLICY "Students can create own submissions"
  ON submissions FOR INSERT
  WITH CHECK (auth.uid() = student_id);

-- Students can update their own submissions
CREATE POLICY "Students can update own submissions"
  ON submissions FOR UPDATE
  USING (auth.uid() = student_id);

-- Code drafts policies
-- Students can manage their own drafts
CREATE POLICY "Students can manage own drafts"
  ON code_drafts FOR ALL
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Instructors can read all drafts
CREATE POLICY "Instructors can read all drafts"
  ON code_drafts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );

-- Hint requests policies
-- Students can manage their own hint requests
CREATE POLICY "Students can manage own hint requests"
  ON hint_requests FOR ALL
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Instructors can read all hint requests
CREATE POLICY "Instructors can read all hint requests"
  ON hint_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('instructor', 'admin')
    )
  );
