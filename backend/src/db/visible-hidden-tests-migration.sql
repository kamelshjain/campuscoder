-- ============================================
-- VISIBLE AND HIDDEN TEST CASES MIGRATION
-- ============================================
-- This migration splits test_cases into visible and hidden test cases
-- Visible: First 2 test cases (shown during test)
-- Hidden: Remaining test cases (shown only after submission)

-- Add new columns for visible and hidden test cases
ALTER TABLE question_bank
ADD COLUMN IF NOT EXISTS visible_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb;

-- Migrate existing test_cases to visible and hidden
-- First 2 test cases become visible, rest become hidden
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
  AND jsonb_array_length(test_cases) > 0
  AND (visible_test_cases = '[]'::jsonb OR visible_test_cases IS NULL);

-- Add columns to timed_test_submissions for tracking visible/hidden results
ALTER TABLE timed_test_submissions
ADD COLUMN IF NOT EXISTS visible_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS visible_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_final_submission BOOLEAN DEFAULT false;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_final 
ON timed_test_submissions(test_id, question_id, is_final_submission);

-- Add comments
COMMENT ON COLUMN question_bank.visible_test_cases IS 'Test cases shown during test (typically 2)';
COMMENT ON COLUMN question_bank.hidden_test_cases IS 'Test cases shown only after submission (typically 8-10)';
COMMENT ON COLUMN timed_test_submissions.is_final_submission IS 'True if this is the final submission, false if just running visible tests';

-- Verify migration
DO $$
DECLARE
  total_questions INTEGER;
  migrated_questions INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_questions FROM question_bank WHERE test_cases IS NOT NULL;
  SELECT COUNT(*) INTO migrated_questions FROM question_bank WHERE visible_test_cases != '[]'::jsonb;
  
  RAISE NOTICE 'Migration complete:';
  RAISE NOTICE '  Total questions with test cases: %', total_questions;
  RAISE NOTICE '  Questions migrated: %', migrated_questions;
  RAISE NOTICE '  Questions with visible tests: %', (SELECT COUNT(*) FROM question_bank WHERE jsonb_array_length(visible_test_cases) > 0);
  RAISE NOTICE '  Questions with hidden tests: %', (SELECT COUNT(*) FROM question_bank WHERE jsonb_array_length(hidden_test_cases) > 0);
END $$;
