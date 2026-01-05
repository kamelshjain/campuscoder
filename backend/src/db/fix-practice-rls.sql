-- Fix RLS Policies for Practice Mode Tables
-- Run this in Supabase SQL Editor

-- ============================================
-- TOPICS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "public_topics_read" ON topics;
DROP POLICY IF EXISTS "authenticated_topics_read" ON topics;

-- Enable RLS
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read topics
CREATE POLICY "authenticated_topics_read" ON topics
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- QUESTION_TOPICS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "public_question_topics_read" ON question_topics;
DROP POLICY IF EXISTS "authenticated_question_topics_read" ON question_topics;

-- Enable RLS
ALTER TABLE question_topics ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read question_topics
CREATE POLICY "authenticated_question_topics_read" ON question_topics
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- PRACTICE_SESSIONS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "users_own_practice_sessions" ON practice_sessions;
DROP POLICY IF EXISTS "users_insert_practice_sessions" ON practice_sessions;
DROP POLICY IF EXISTS "users_update_practice_sessions" ON practice_sessions;

-- Enable RLS
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;

-- Users can view their own practice sessions
CREATE POLICY "users_own_practice_sessions" ON practice_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own practice sessions
CREATE POLICY "users_insert_practice_sessions" ON practice_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own practice sessions
CREATE POLICY "users_update_practice_sessions" ON practice_sessions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- USER_TOPIC_PROGRESS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "users_own_topic_progress" ON user_topic_progress;
DROP POLICY IF EXISTS "users_insert_topic_progress" ON user_topic_progress;
DROP POLICY IF EXISTS "users_update_topic_progress" ON user_topic_progress;

-- Enable RLS
ALTER TABLE user_topic_progress ENABLE ROW LEVEL SECURITY;

-- Users can view their own topic progress
CREATE POLICY "users_own_topic_progress" ON user_topic_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own topic progress
CREATE POLICY "users_insert_topic_progress" ON user_topic_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own topic progress
CREATE POLICY "users_update_topic_progress" ON user_topic_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- QUESTION_HINTS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "authenticated_hints_read" ON question_hints;

-- Enable RLS
ALTER TABLE question_hints ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read hints
CREATE POLICY "authenticated_hints_read" ON question_hints
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- QUESTION_SOLUTIONS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "authenticated_solutions_read" ON question_solutions;

-- Enable RLS
ALTER TABLE question_solutions ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read solutions
CREATE POLICY "authenticated_solutions_read" ON question_solutions
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- VERIFY POLICIES
-- ============================================

-- Check all policies for practice mode tables
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename IN (
  'topics',
  'question_topics',
  'practice_sessions',
  'user_topic_progress',
  'question_hints',
  'question_solutions'
)
ORDER BY tablename, policyname;

-- Verify RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename IN (
  'topics',
  'question_topics',
  'practice_sessions',
  'user_topic_progress',
  'question_hints',
  'question_solutions'
)
ORDER BY tablename;
