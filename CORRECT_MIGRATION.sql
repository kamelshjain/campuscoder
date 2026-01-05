-- ============================================
-- CORRECT MIGRATION - Run This in Supabase
-- ============================================

-- Step 1: Add columns to timed_test_submissions
ALTER TABLE timed_test_submissions
ADD COLUMN IF NOT EXISTS score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS passed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS visible_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS visible_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_final_submission BOOLEAN DEFAULT false;

-- Step 2: Add columns to question_bank
ALTER TABLE question_bank
ADD COLUMN IF NOT EXISTS visible_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb;

-- Step 3: Create indexes (only for columns that exist!)
CREATE INDEX IF NOT EXISTS idx_submissions_test_question 
ON timed_test_submissions(test_id, question_id);

CREATE INDEX IF NOT EXISTS idx_submissions_final 
ON timed_test_submissions(is_final_submission) 
WHERE is_final_submission = true;

-- Step 4: Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'timed_test_submissions' 
AND column_name IN ('score', 'passed', 'visible_tests_passed', 'hidden_tests_passed', 'is_final_submission');
