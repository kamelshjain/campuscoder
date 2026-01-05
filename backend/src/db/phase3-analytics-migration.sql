-- Phase 3: Analytics & Enhanced Metrics Migration

-- User analytics table
CREATE TABLE IF NOT EXISTS user_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  total_problems_solved INTEGER DEFAULT 0,
  total_tests_taken INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0,
  total_time_spent INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  easy_solved INTEGER DEFAULT 0,
  medium_solved INTEGER DEFAULT 0,
  hard_solved INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Daily activity tracking
CREATE TABLE IF NOT EXISTS daily_activity (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  problems_solved INTEGER DEFAULT 0,
  time_spent INTEGER DEFAULT 0,
  tests_taken INTEGER DEFAULT 0,
  score_sum INTEGER DEFAULT 0,
  test_count INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, date)
);

-- Performance history
CREATE TABLE IF NOT EXISTS performance_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  metric_type VARCHAR(50) NOT NULL,
  metric_value DECIMAL(10,2) NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- Weak areas tracking
CREATE TABLE IF NOT EXISTS weak_areas (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  attempts INTEGER DEFAULT 0,
  failures INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0,
  last_attempt TIMESTAMP,
  PRIMARY KEY (user_id, topic_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_analytics_user ON user_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_activity_user ON daily_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_activity_date ON daily_activity(date);
CREATE INDEX IF NOT EXISTS idx_performance_history_user ON performance_history(user_id);
CREATE INDEX IF NOT EXISTS idx_performance_history_date ON performance_history(recorded_at);
CREATE INDEX IF NOT EXISTS idx_weak_areas_user ON weak_areas(user_id);

-- Function to update user analytics
CREATE OR REPLACE FUNCTION update_user_analytics()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_analytics (user_id, total_problems_solved, updated_at)
  VALUES (NEW.user_id, 1, NOW())
  ON CONFLICT (user_id) 
  DO UPDATE SET
    total_problems_solved = user_analytics.total_problems_solved + 1,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update analytics when practice session is solved
CREATE TRIGGER update_analytics_on_solve
AFTER UPDATE OF solved ON practice_sessions
FOR EACH ROW
WHEN (NEW.solved = TRUE AND OLD.solved = FALSE)
EXECUTE FUNCTION update_user_analytics();

-- Function to update daily activity
CREATE OR REPLACE FUNCTION update_daily_activity()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO daily_activity (user_id, date, problems_solved)
  VALUES (NEW.user_id, CURRENT_DATE, 1)
  ON CONFLICT (user_id, date)
  DO UPDATE SET
    problems_solved = daily_activity.problems_solved + 1;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to track daily activity
CREATE TRIGGER track_daily_activity
AFTER UPDATE OF solved ON practice_sessions
FOR EACH ROW
WHEN (NEW.solved = TRUE AND OLD.solved = FALSE)
EXECUTE FUNCTION update_daily_activity();

-- Add comments
COMMENT ON TABLE user_analytics IS 'Overall user performance analytics';
COMMENT ON TABLE daily_activity IS 'Daily activity tracking for streak calculation';
COMMENT ON TABLE performance_history IS 'Historical performance metrics';
COMMENT ON TABLE weak_areas IS 'Topics where user needs improvement';

-- Sample query to get user analytics
-- SELECT * FROM user_analytics WHERE user_id = 'user-uuid';

-- Sample query to get daily activity
-- SELECT * FROM daily_activity WHERE user_id = 'user-uuid' ORDER BY date DESC LIMIT 30;

-- Sample query to get weak areas
-- SELECT w.*, t.name as topic_name 
-- FROM weak_areas w 
-- JOIN topics t ON w.topic_id = t.id 
-- WHERE w.user_id = 'user-uuid' 
-- ORDER BY w.average_score ASC 
-- LIMIT 5;
