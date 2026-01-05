-- ============================================
-- RUN THIS IN SUPABASE SQL EDITOR
-- ============================================
-- Go to: https://supabase.com/dashboard/project/YOUR-PROJECT/sql
-- Copy and paste this entire file
-- Click "Run"

-- Step 1: Add new columns
ALTER TABLE question_bank
ADD COLUMN IF NOT EXISTS visible_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb;

-- Step 2: Migrate existing test_cases
-- First 2 become visible, rest become hidden
UPDATE question_bank
SET 
  visible_test_cases = (
    SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
    FROM (
      SELECT elem
      FROM jsonb_array_elements(test_cases) WITH ORDINALITY AS t(elem, ord)
      WHERE ord <= 2
      ORDER BY ord
    ) sub
  ),
  hidden_test_cases = (
    SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
    FROM (
      SELECT elem
      FROM jsonb_array_elements(test_cases) WITH ORDINALITY AS t(elem, ord)
      WHERE ord > 2
      ORDER BY ord
    ) sub
  )
WHERE test_cases IS NOT NULL 
  AND jsonb_array_length(test_cases) > 0;

-- Step 3: Add columns to timed_test_submissions
ALTER TABLE timed_test_submissions
ADD COLUMN IF NOT EXISTS visible_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS visible_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_final_submission BOOLEAN DEFAULT false;

-- Step 4: Create index
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_final 
ON timed_test_submissions(test_id, question_id, is_final_submission);

-- Step 5: Verify (check results in output)
SELECT 
  COUNT(*) as total_questions,
  COUNT(*) FILTER (WHERE jsonb_array_length(visible_test_cases) > 0) as with_visible,
  COUNT(*) FILTER (WHERE jsonb_array_length(hidden_test_cases) > 0) as with_hidden
FROM question_bank
WHERE test_cases IS NOT NULL;
