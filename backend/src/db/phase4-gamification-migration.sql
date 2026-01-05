-- Phase 4: Collaborative Features & Gamification Migration
-- Run this migration to add discussion forum and gamification features

-- ============================================
-- DISCUSSION FORUM TABLES
-- ============================================

-- Main discussions table
CREATE TABLE IF NOT EXISTS discussions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  is_solution BOOLEAN DEFAULT FALSE,
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Discussion comments
CREATE TABLE IF NOT EXISTS discussion_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Discussion votes (prevent duplicate votes)
CREATE TABLE IF NOT EXISTS discussion_votes (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
  vote_type VARCHAR(10) CHECK (vote_type IN ('up', 'down')),
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, discussion_id)
);

-- Comment votes
CREATE TABLE IF NOT EXISTS comment_votes (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES discussion_comments(id) ON DELETE CASCADE,
  vote_type VARCHAR(10) CHECK (vote_type IN ('up', 'down')),
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, comment_id)
);

-- Discussion reports (moderation)
CREATE TABLE IF NOT EXISTS discussion_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID REFERENCES discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- GAMIFICATION TABLES
-- ============================================

-- User points and level tracking
CREATE TABLE IF NOT EXISTS user_points (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Badge definitions
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(100),
  criteria JSONB,
  points INTEGER DEFAULT 0,
  rarity VARCHAR(20) DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- User badge collection
CREATE TABLE IF NOT EXISTS user_badges (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_id)
);

-- Leaderboard rankings
CREATE TABLE IF NOT EXISTS leaderboard (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  period VARCHAR(20) CHECK (period IN ('daily', 'weekly', 'monthly', 'all-time')),
  rank INTEGER,
  points INTEGER DEFAULT 0,
  problems_solved INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, period)
);

-- Daily challenges
CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  question_id UUID REFERENCES question_bank(id) ON DELETE CASCADE,
  bonus_points INTEGER DEFAULT 50,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User challenge completion
CREATE TABLE IF NOT EXISTS user_challenges (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES daily_challenges(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  PRIMARY KEY (user_id, challenge_id)
);

-- Point transactions (audit trail)
CREATE TABLE IF NOT EXISTS point_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  reason VARCHAR(200) NOT NULL,
  reference_id UUID,
  reference_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_discussions_question ON discussions(question_id);
CREATE INDEX IF NOT EXISTS idx_discussions_user ON discussions(user_id);
CREATE INDEX IF NOT EXISTS idx_discussions_created ON discussions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discussion_comments_discussion ON discussion_comments(discussion_id);
CREATE INDEX IF NOT EXISTS idx_discussion_votes_discussion ON discussion_votes(discussion_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period_rank ON leaderboard(period, rank);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_date ON daily_challenges(date);
CREATE INDEX IF NOT EXISTS idx_point_transactions_user ON point_transactions(user_id, created_at DESC);

-- ============================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ============================================

-- Update discussion upvotes/downvotes count
CREATE OR REPLACE FUNCTION update_discussion_votes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.vote_type = 'up' THEN
      UPDATE discussions SET upvotes = upvotes + 1 WHERE id = NEW.discussion_id;
    ELSE
      UPDATE discussions SET downvotes = downvotes + 1 WHERE id = NEW.discussion_id;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.vote_type = 'up' AND NEW.vote_type = 'down' THEN
      UPDATE discussions SET upvotes = upvotes - 1, downvotes = downvotes + 1 WHERE id = NEW.discussion_id;
    ELSIF OLD.vote_type = 'down' AND NEW.vote_type = 'up' THEN
      UPDATE discussions SET upvotes = upvotes + 1, downvotes = downvotes - 1 WHERE id = NEW.discussion_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.vote_type = 'up' THEN
      UPDATE discussions SET upvotes = upvotes - 1 WHERE id = OLD.discussion_id;
    ELSE
      UPDATE discussions SET downvotes = downvotes - 1 WHERE id = OLD.discussion_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER discussion_votes_trigger
AFTER INSERT OR UPDATE OR DELETE ON discussion_votes
FOR EACH ROW EXECUTE FUNCTION update_discussion_votes();

-- Update comment upvotes count
CREATE OR REPLACE FUNCTION update_comment_votes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE discussion_comments 
    SET upvotes = (SELECT COUNT(*) FROM comment_votes WHERE comment_id = NEW.comment_id AND vote_type = 'up')
    WHERE id = NEW.comment_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE discussion_comments 
    SET upvotes = (SELECT COUNT(*) FROM comment_votes WHERE comment_id = OLD.comment_id AND vote_type = 'up')
    WHERE id = OLD.comment_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER comment_votes_trigger
AFTER INSERT OR UPDATE OR DELETE ON comment_votes
FOR EACH ROW EXECUTE FUNCTION update_comment_votes();

-- Update user points and level
CREATE OR REPLACE FUNCTION update_user_level()
RETURNS TRIGGER AS $$
DECLARE
  new_level INTEGER;
BEGIN
  -- Calculate level based on points
  IF NEW.total_points < 100 THEN
    new_level := 1;
  ELSIF NEW.total_points < 250 THEN
    new_level := 2;
  ELSIF NEW.total_points < 500 THEN
    new_level := 3;
  ELSIF NEW.total_points < 1000 THEN
    new_level := 4;
  ELSIF NEW.total_points < 2000 THEN
    new_level := 5;
  ELSE
    new_level := 5 + ((NEW.total_points - 2000) / 1000);
  END IF;
  
  NEW.level := new_level;
  NEW.updated_at := NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_level_trigger
BEFORE UPDATE ON user_points
FOR EACH ROW EXECUTE FUNCTION update_user_level();

-- ============================================
-- SEED INITIAL BADGES
-- ============================================

INSERT INTO badges (name, description, icon, criteria, points, rarity) VALUES
  ('First Steps', 'Solve your first problem', '🎯', '{"problems_solved": 1}', 10, 'common'),
  ('Getting Started', 'Solve 10 problems', '🚀', '{"problems_solved": 10}', 50, 'common'),
  ('Problem Solver', 'Solve 50 problems', '💪', '{"problems_solved": 50}', 200, 'rare'),
  ('Master Coder', 'Solve 100 problems', '👑', '{"problems_solved": 100}', 500, 'epic'),
  ('Legend', 'Solve 250 problems', '⭐', '{"problems_solved": 250}', 1000, 'legendary'),
  ('Speed Demon', 'Solve a problem in under 5 minutes', '⚡', '{"time_limit": 300}', 100, 'rare'),
  ('Perfectionist', 'Get 100% on 10 problems', '💯', '{"perfect_scores": 10}', 150, 'rare'),
  ('Streak Master', 'Maintain a 7-day streak', '🔥', '{"streak": 7}', 100, 'rare'),
  ('Dedicated', 'Maintain a 30-day streak', '🏆', '{"streak": 30}', 500, 'epic'),
  ('Early Bird', 'Solve a problem before 8 AM', '🌅', '{"time_before": "08:00"}', 50, 'common'),
  ('Night Owl', 'Solve a problem after 10 PM', '🦉', '{"time_after": "22:00"}', 50, 'common'),
  ('Helpful', 'Get 50 upvotes on discussions', '🤝', '{"discussion_upvotes": 50}', 200, 'rare'),
  ('Challenger', 'Complete 10 daily challenges', '🎖️', '{"challenges_completed": 10}', 300, 'epic'),
  ('Easy Master', 'Solve 25 easy problems', '🟢', '{"easy_solved": 25}', 100, 'common'),
  ('Medium Master', 'Solve 25 medium problems', '🟡', '{"medium_solved": 25}', 200, 'rare'),
  ('Hard Master', 'Solve 25 hard problems', '🔴', '{"hard_solved": 25}', 400, 'epic')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- INITIALIZE USER POINTS FOR EXISTING USERS
-- ============================================

INSERT INTO user_points (user_id, total_points, level, current_streak, longest_streak, last_activity_date)
SELECT 
  id,
  0,
  1,
  0,
  0,
  NULL
FROM users
ON CONFLICT (user_id) DO NOTHING;

-- ============================================
-- VIEWS FOR EASY QUERYING
-- ============================================

-- Leaderboard view with user details
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT 
  l.rank,
  l.period,
  l.points,
  l.problems_solved,
  u.id as user_id,
  u.email,
  up.level,
  up.current_streak
FROM leaderboard l
JOIN users u ON l.user_id = u.id
JOIN user_points up ON u.id = up.user_id
ORDER BY l.period, l.rank;

-- User achievements view (only if user_analytics exists from Phase 3)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'user_analytics') THEN
    CREATE OR REPLACE VIEW user_achievements_view AS
    SELECT 
      u.id as user_id,
      u.email,
      up.total_points,
      up.level,
      up.current_streak,
      up.longest_streak,
      COUNT(DISTINCT ub.badge_id) as badges_earned,
      COALESCE(ua.total_problems_solved, 0) as problems_solved,
      COALESCE(ua.average_score, 0) as average_score
    FROM users u
    LEFT JOIN user_points up ON u.id = up.user_id
    LEFT JOIN user_badges ub ON u.id = ub.user_id
    LEFT JOIN user_analytics ua ON u.id = ua.user_id
    GROUP BY u.id, u.email, up.total_points, up.level, up.current_streak, up.longest_streak, ua.total_problems_solved, ua.average_score;
  ELSE
    -- Create simplified view without user_analytics
    CREATE OR REPLACE VIEW user_achievements_view AS
    SELECT 
      u.id as user_id,
      u.email,
      up.total_points,
      up.level,
      up.current_streak,
      up.longest_streak,
      COUNT(DISTINCT ub.badge_id) as badges_earned,
      0 as problems_solved,
      0 as average_score
    FROM users u
    LEFT JOIN user_points up ON u.id = up.user_id
    LEFT JOIN user_badges ub ON u.id = ub.user_id
    GROUP BY u.id, u.email, up.total_points, up.level, up.current_streak, up.longest_streak;
  END IF;
END $$;

-- ============================================
-- MIGRATION COMPLETE
-- ============================================

-- Verify tables created
DO $$
BEGIN
  RAISE NOTICE 'Phase 4 Migration Complete!';
  RAISE NOTICE 'Created tables: discussions, discussion_comments, discussion_votes, user_points, badges, user_badges, leaderboard, daily_challenges';
  RAISE NOTICE 'Seeded % badges', (SELECT COUNT(*) FROM badges);
  RAISE NOTICE 'Initialized points for % users', (SELECT COUNT(*) FROM user_points);
END $$;
