-- Phase 2: Practice Mode & Topic-Based Learning Migration

-- Topics table
CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  parent_topic_id UUID REFERENCES topics(id),
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Question topics mapping
CREATE TABLE IF NOT EXISTS question_topics (
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, topic_id)
);

-- Practice sessions
CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  attempts INTEGER DEFAULT 0,
  solved BOOLEAN DEFAULT FALSE,
  hints_used INTEGER DEFAULT 0,
  solution_viewed BOOLEAN DEFAULT FALSE,
  time_spent INTEGER DEFAULT 0,
  last_code TEXT,
  best_score INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

-- User topic progress
CREATE TABLE IF NOT EXISTS user_topic_progress (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  problems_solved INTEGER DEFAULT 0,
  total_problems INTEGER DEFAULT 0,
  mastery_level INTEGER DEFAULT 0,
  last_practiced TIMESTAMP,
  PRIMARY KEY (user_id, topic_id)
);

-- Hints table
CREATE TABLE IF NOT EXISTS question_hints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  hint_text TEXT NOT NULL,
  hint_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Solutions table
CREATE TABLE IF NOT EXISTS question_solutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  language VARCHAR(50) NOT NULL,
  solution_code TEXT NOT NULL,
  explanation TEXT,
  time_complexity VARCHAR(100),
  space_complexity VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_question_topics_question ON question_topics(question_id);
CREATE INDEX IF NOT EXISTS idx_question_topics_topic ON question_topics(topic_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_question ON practice_sessions(question_id);
CREATE INDEX IF NOT EXISTS idx_user_topic_progress_user ON user_topic_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_question_hints_question ON question_hints(question_id);
CREATE INDEX IF NOT EXISTS idx_question_solutions_question ON question_solutions(question_id);

-- Insert default topics
INSERT INTO topics (name, description, icon, display_order) VALUES
('Arrays', 'Array manipulation, searching, and sorting problems', '📊', 1),
('Strings', 'String processing and pattern matching', '📝', 2),
('Linked Lists', 'Singly and doubly linked list operations', '🔗', 3),
('Trees', 'Binary trees, BST, and tree traversals', '🌳', 4),
('Graphs', 'Graph algorithms and traversals', '🕸️', 5),
('Dynamic Programming', 'Optimization problems using DP', '💎', 6),
('Recursion', 'Recursive problem solving', '🔄', 7),
('Sorting', 'Sorting algorithms and applications', '↕️', 8),
('Searching', 'Binary search and search algorithms', '🔍', 9),
('Hash Tables', 'Hash map and set problems', '#️⃣', 10),
('Stack & Queue', 'Stack and queue data structures', '📚', 11),
('Math', 'Mathematical and number theory problems', '🔢', 12),
('Greedy', 'Greedy algorithm problems', '🎯', 13),
('Backtracking', 'Backtracking and constraint satisfaction', '⏪', 14),
('Bit Manipulation', 'Bitwise operations', '0️⃣1️⃣', 15)
ON CONFLICT (name) DO NOTHING;

-- Add comments
COMMENT ON TABLE topics IS 'Topics for organizing questions';
COMMENT ON TABLE question_topics IS 'Many-to-many relationship between questions and topics';
COMMENT ON TABLE practice_sessions IS 'Track user practice sessions for each question';
COMMENT ON TABLE user_topic_progress IS 'Track user progress per topic';
COMMENT ON TABLE question_hints IS 'Hints for questions in practice mode';
COMMENT ON TABLE question_solutions IS 'Reference solutions for questions';

-- Verify the migration
SELECT 
  'Topics' as table_name, 
  COUNT(*) as count 
FROM topics
UNION ALL
SELECT 
  'Question Topics' as table_name, 
  COUNT(*) as count 
FROM question_topics
UNION ALL
SELECT 
  'Practice Sessions' as table_name, 
  COUNT(*) as count 
FROM practice_sessions;
