# Campus Coder - Test System Enhancement Tasks

## PHASE 1: DARK MODE + CODE EXECUTION (Week 1)

### Task 1.1: Implement Dark Mode System
**Priority:** HIGH | **Estimated Time:** 4 hours

#### Subtasks:
- [ ] Create ThemeContext provider (`frontend/src/contexts/ThemeContext.js`)
- [ ] Add theme toggle component (`frontend/src/components/ThemeToggle.js`)
- [ ] Update global CSS with dark mode variables
- [ ] Add theme persistence to localStorage
- [ ] Update all major components with dark mode classes
- [ ] Test dark mode across all pages

#### Files to Create:
- `frontend/src/contexts/ThemeContext.js`
- `frontend/src/components/ThemeToggle.js`
- `frontend/src/styles/dark-mode.css`

#### Files to Modify:
- `frontend/src/app/layout.js` (wrap with ThemeProvider)
- `frontend/src/components/CodeEditor.js` (add dark theme)
- `frontend/src/components/TimedTest.js` (dark mode classes)
- All dashboard and test pages

---

### Task 1.2: Enhanced Code Execution Controls
**Priority:** HIGH | **Estimated Time:** 6 hours

#### Subtasks:
- [ ] Add "Compile Only" button and API endpoint
- [ ] Add "Run Sample" button (runs visible test cases only)
- [ ] Add "Custom Input" modal and functionality
- [ ] Add execution progress indicator
- [ ] Add cancel execution button
- [ ] Show execution time and memory usage
- [ ] Add keyboard shortcuts (Ctrl+Enter to run)

#### Backend Files to Create:
- `backend/src/services/compileService.ts` (syntax check only)
- `backend/src/controllers/executionController.ts`

#### Backend Files to Modify:
- `backend/src/routes/timedTestRoutes.ts` (add new endpoints)
- `backend/src/services/judge0Service.ts` (add compile-only mode)

#### Frontend Files to Modify:
- `frontend/src/components/TimedTest.js` (add execution controls)
- `frontend/src/components/CodeExecutionPanel.js` (new component)

#### API Endpoints to Add:
```
POST /api/tests/:testId/compile - Compile code only
POST /api/tests/:testId/run-sample - Run sample test cases
POST /api/tests/:testId/run-custom - Run with custom input
POST /api/tests/:testId/cancel - Cancel running execution
```

---

### Task 1.3: Sample vs Hidden Test Cases
**Priority:** HIGH | **Estimated Time:** 5 hours

#### Subtasks:
- [ ] Update question bank schema to support sample/hidden test cases
- [ ] Modify question upload to categorize test cases
- [ ] Update test evaluator to handle sample tests separately
- [ ] Show detailed results for sample tests
- [ ] Show only pass/fail for hidden tests
- [ ] Add test case hints

#### Database Migration:
```sql
ALTER TABLE question_bank 
ADD COLUMN sample_test_cases JSONB,
ADD COLUMN hidden_test_cases JSONB;

-- Migrate existing test_cases to hidden_test_cases
UPDATE question_bank 
SET hidden_test_cases = test_cases,
    sample_test_cases = '[]'::jsonb;
```

#### Files to Modify:
- `backend/src/db/question-bank-migration.sql`
- `backend/src/services/excelParser.ts` (parse sample vs hidden)
- `backend/src/services/testEvaluator.ts` (separate evaluation)
- `frontend/src/components/TimedTest.js` (display sample tests)

---

## PHASE 2: PRACTICE/EXAM MODES + TEMPLATES (Week 2)

### Task 2.1: Practice Mode Implementation
**Priority:** HIGH | **Estimated Time:** 8 hours

#### Subtasks:
- [ ] Create practice mode database schema
- [ ] Create practice mode start page
- [ ] Create practice mode test component
- [ ] Show all test cases in practice mode
- [ ] Add hints system
- [ ] Add solution viewer (after solving)
- [ ] Add unlimited attempts
- [ ] Remove time limit

#### Database Schema:
```sql
CREATE TABLE practice_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  question_id UUID REFERENCES question_bank(id),
  attempts INTEGER DEFAULT 0,
  solved BOOLEAN DEFAULT FALSE,
  hints_used INTEGER DEFAULT 0,
  solution_viewed BOOLEAN DEFAULT FALSE,
  time_spent INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Files to Create:
- `frontend/src/app/practice/page.js`
- `frontend/src/app/practice/[questionId]/page.js`
- `frontend/src/components/PracticeMode.js`
- `frontend/src/components/HintPanel.js`
- `frontend/src/components/SolutionViewer.js`
- `backend/src/controllers/practiceController.ts`
- `backend/src/routes/practiceRoutes.ts`
- `backend/src/db/practice-mode-migration.sql`

---

### Task 2.2: Code Templates & Boilerplate
**Priority:** MEDIUM | **Estimated Time:** 4 hours

#### Subtasks:
- [ ] Create template system for each language
- [ ] Add template field to question bank
- [ ] Pre-fill editor with template on question load
- [ ] Add customizable templates per question
- [ ] Create template library for instructors

#### Database Changes:
```sql
ALTER TABLE question_bank 
ADD COLUMN code_template TEXT,
ADD COLUMN function_signature TEXT;
```

#### Files to Create:
- `backend/src/services/templateService.ts`
- `frontend/src/utils/codeTemplates.js`

#### Files to Modify:
- `frontend/src/components/TimedTest.js` (load template)
- `frontend/src/components/PracticeMode.js` (load template)
- `frontend/src/components/QuestionBankForm.js` (add template field)

---

### Task 2.3: Exam Mode Enhancements
**Priority:** MEDIUM | **Estimated Time:** 4 hours

#### Subtasks:
- [ ] Add exam mode flag to tests
- [ ] Implement strict time enforcement
- [ ] Add warning at 10 minutes, 5 minutes, 1 minute
- [ ] Auto-submit on time expiry
- [ ] Disable hints in exam mode
- [ ] Add full-screen mode
- [ ] Add tab-switch detection (proctoring)

#### Files to Modify:
- `frontend/src/components/TimedTest.js` (exam mode features)
- `backend/src/controllers/timedTestController.ts` (exam mode logic)

---

## PHASE 3: ANALYTICS + TOPICS + ENHANCEMENTS (Week 3)

### Task 3.1: Topic-Based Practice System
**Priority:** HIGH | **Estimated Time:** 6 hours

#### Subtasks:
- [ ] Add topics/tags to question bank
- [ ] Create topic browser page
- [ ] Add topic filter to practice mode
- [ ] Create skill tree visualization
- [ ] Add recommended problems algorithm
- [ ] Create daily challenge system

#### Database Schema:
```sql
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  parent_topic_id UUID REFERENCES topics(id),
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE question_topics (
  question_id UUID REFERENCES question_bank(id),
  topic_id UUID REFERENCES topics(id),
  PRIMARY KEY (question_id, topic_id)
);

CREATE TABLE user_topic_progress (
  user_id UUID REFERENCES users(id),
  topic_id UUID REFERENCES topics(id),
  problems_solved INTEGER DEFAULT 0,
  total_problems INTEGER DEFAULT 0,
  mastery_level INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, topic_id)
);
```

#### Files to Create:
- `frontend/src/app/practice/topics/page.js`
- `frontend/src/app/practice/topics/[topicId]/page.js`
- `frontend/src/components/TopicBrowser.js`
- `frontend/src/components/SkillTree.js`
- `backend/src/controllers/topicController.ts`
- `backend/src/routes/topicRoutes.ts`
- `backend/src/db/topics-migration.sql`

---

### Task 3.2: Enhanced Analytics Dashboard
**Priority:** HIGH | **Estimated Time:** 6 hours

#### Subtasks:
- [ ] Create analytics database schema
- [ ] Build analytics calculation service
- [ ] Create student analytics dashboard
- [ ] Add performance graphs (Chart.js)
- [ ] Show weak areas and recommendations
- [ ] Add comparison with peers
- [ ] Create instructor analytics view

#### Database Schema:
```sql
CREATE TABLE user_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  total_problems_solved INTEGER DEFAULT 0,
  total_tests_taken INTEGER DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0,
  total_time_spent INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  easy_solved INTEGER DEFAULT 0,
  medium_solved INTEGER DEFAULT 0,
  hard_solved INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE daily_activity (
  user_id UUID REFERENCES users(id),
  date DATE NOT NULL,
  problems_solved INTEGER DEFAULT 0,
  time_spent INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, date)
);
```

#### Files to Create:
- `frontend/src/app/analytics/page.js`
- `frontend/src/components/AnalyticsDashboard.js`
- `frontend/src/components/PerformanceGraph.js`
- `frontend/src/components/WeakAreasPanel.js`
- `backend/src/services/analyticsService.ts`
- `backend/src/controllers/analyticsController.ts`
- `backend/src/routes/analyticsRoutes.ts`
- `backend/src/db/analytics-migration.sql`

---

### Task 3.3: Question Enhancements
**Priority:** MEDIUM | **Estimated Time:** 5 hours

#### Subtasks:
- [ ] Add difficulty, topic, company tags
- [ ] Add constraints section
- [ ] Add multiple examples with explanations
- [ ] Add follow-up questions
- [ ] Add related problems
- [ ] Improve question display UI

#### Database Changes:
```sql
ALTER TABLE question_bank 
ADD COLUMN tags TEXT[],
ADD COLUMN company_tags TEXT[],
ADD COLUMN constraints TEXT,
ADD COLUMN examples JSONB,
ADD COLUMN follow_up_questions TEXT[],
ADD COLUMN related_questions UUID[];
```

#### Files to Modify:
- `frontend/src/components/TimedTest.js` (enhanced question display)
- `frontend/src/components/QuestionBankForm.js` (add new fields)
- `backend/src/services/excelParser.ts` (parse new fields)

---

## PHASE 4: COLLABORATIVE + GAMIFICATION (Week 4)

### Task 4.1: Discussion Forum
**Priority:** MEDIUM | **Estimated Time:** 8 hours

#### Subtasks:
- [ ] Create discussion database schema
- [ ] Build discussion forum UI
- [ ] Add post creation and editing
- [ ] Add comment system
- [ ] Add upvote/downvote
- [ ] Add report functionality
- [ ] Add moderation tools for instructors

#### Database Schema:
```sql
CREATE TABLE discussions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID REFERENCES question_bank(id),
  user_id UUID REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  is_solution BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE discussion_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID REFERENCES discussions(id),
  user_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE discussion_votes (
  user_id UUID REFERENCES users(id),
  discussion_id UUID REFERENCES discussions(id),
  vote_type VARCHAR(10) CHECK (vote_type IN ('up', 'down')),
  PRIMARY KEY (user_id, discussion_id)
);
```

#### Files to Create:
- `frontend/src/app/practice/[questionId]/discuss/page.js`
- `frontend/src/components/DiscussionForum.js`
- `frontend/src/components/DiscussionPost.js`
- `frontend/src/components/CommentSection.js`
- `backend/src/controllers/discussionController.ts`
- `backend/src/routes/discussionRoutes.ts`
- `backend/src/db/discussion-migration.sql`

---

### Task 4.2: Gamification System
**Priority:** MEDIUM | **Estimated Time:** 6 hours

#### Subtasks:
- [ ] Create points and badges system
- [ ] Build leaderboard (daily, weekly, all-time)
- [ ] Add achievement tracking
- [ ] Create streak system
- [ ] Add level progression
- [ ] Create challenges system

#### Database Schema:
```sql
CREATE TABLE user_points (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  total_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity_date DATE
);

CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(100),
  criteria JSONB,
  points INTEGER DEFAULT 0
);

CREATE TABLE user_badges (
  user_id UUID REFERENCES users(id),
  badge_id UUID REFERENCES badges(id),
  earned_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_id)
);

CREATE TABLE leaderboard (
  user_id UUID REFERENCES users(id),
  period VARCHAR(20) CHECK (period IN ('daily', 'weekly', 'monthly', 'all-time')),
  rank INTEGER,
  points INTEGER,
  problems_solved INTEGER,
  updated_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, period)
);
```

#### Files to Create:
- `frontend/src/app/leaderboard/page.js`
- `frontend/src/components/Leaderboard.js`
- `frontend/src/components/BadgeDisplay.js`
- `frontend/src/components/StreakTracker.js`
- `backend/src/services/gamificationService.ts`
- `backend/src/controllers/leaderboardController.ts`
- `backend/src/routes/leaderboardRoutes.ts`
- `backend/src/db/gamification-migration.sql`

---

### Task 4.3: Additional Features
**Priority:** LOW | **Estimated Time:** 6 hours

#### Subtasks:
- [ ] Add auto-save (every 30 seconds)
- [ ] Add keyboard shortcuts
- [ ] Add code formatting button
- [ ] Add export code feature
- [ ] Add bookmarks system
- [ ] Add time tracking per question
- [ ] Improve mobile responsiveness

#### Files to Modify:
- `frontend/src/components/TimedTest.js` (auto-save, shortcuts)
- `frontend/src/components/PracticeMode.js` (auto-save, shortcuts)
- `frontend/src/components/CodeEditor.js` (formatting)

---

## TESTING & DEPLOYMENT

### Task 5.1: Testing
**Priority:** HIGH | **Estimated Time:** 4 hours

#### Subtasks:
- [ ] Test all execution modes
- [ ] Test practice and exam modes
- [ ] Test dark mode across all pages
- [ ] Test analytics calculations
- [ ] Test discussion forum
- [ ] Test leaderboard updates
- [ ] Performance testing
- [ ] Mobile testing

---

### Task 5.2: Documentation
**Priority:** MEDIUM | **Estimated Time:** 3 hours

#### Subtasks:
- [ ] Update user guide
- [ ] Create instructor guide for new features
- [ ] Document API endpoints
- [ ] Create video tutorials
- [ ] Update README

---

## SUMMARY

**Total Estimated Time:** 75 hours (approximately 2-3 weeks with 1-2 developers)

**Priority Breakdown:**
- HIGH Priority: 45 hours
- MEDIUM Priority: 24 hours
- LOW Priority: 6 hours

**Phase Timeline:**
- Phase 1: 15 hours (3-4 days)
- Phase 2: 16 hours (3-4 days)
- Phase 3: 17 hours (4-5 days)
- Phase 4: 20 hours (4-5 days)
- Testing & Docs: 7 hours (2 days)

**Dependencies:**
- Judge0 API access
- OpenAI API (for AI tutor)
- Chart.js library
- Monaco Editor
- Supabase database

**Next Steps:**
1. Review and approve task list
2. Set up development environment
3. Start with Phase 1 (Dark Mode + Code Execution)
4. Iterate and gather feedback
5. Deploy incrementally
