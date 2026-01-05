-- ============================================
-- QUICK FIX: Practice Mode RLS Policies
-- Copy this ENTIRE file and paste into Supabase SQL Editor
-- ============================================

-- 1. TOPICS TABLE
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_topics_read" ON topics;
CREATE POLICY "authenticated_topics_read" ON topics
  FOR SELECT TO authenticated USING (true);

-- 2. QUESTION_TOPICS TABLE
ALTER TABLE question_topics ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_question_topics_read" ON question_topics;
CREATE POLICY "authenticated_question_topics_read" ON question_topics
  FOR SELECT TO authenticated USING (true);

-- 3. PRACTICE_SESSIONS TABLE
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_own_practice_sessions" ON practice_sessions;
DROP POLICY IF EXISTS "users_insert_practice_sessions" ON practice_sessions;
DROP POLICY IF EXISTS "users_update_practice_sessions" ON practice_sessions;

CREATE POLICY "users_own_practice_sessions" ON practice_sessions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "users_insert_practice_sessions" ON practice_sessions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_practice_sessions" ON practice_sessions
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- 4. USER_TOPIC_PROGRESS TABLE
ALTER TABLE user_topic_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_own_topic_progress" ON user_topic_progress;
DROP POLICY IF EXISTS "users_insert_topic_progress" ON user_topic_progress;
DROP POLICY IF EXISTS "users_update_topic_progress" ON user_topic_progress;

CREATE POLICY "users_own_topic_progress" ON user_topic_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "users_insert_topic_progress" ON user_topic_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_topic_progress" ON user_topic_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- 5. QUESTION_HINTS TABLE
ALTER TABLE question_hints ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_hints_read" ON question_hints;
CREATE POLICY "authenticated_hints_read" ON question_hints
  FOR SELECT TO authenticated USING (true);

-- 6. QUESTION_SOLUTIONS TABLE
ALTER TABLE question_solutions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated_solutions_read" ON question_solutions;
CREATE POLICY "authenticated_solutions_read" ON question_solutions
  FOR SELECT TO authenticated USING (true);

-- DONE! Now refresh your frontend page.
