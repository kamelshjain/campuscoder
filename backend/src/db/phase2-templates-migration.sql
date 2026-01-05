-- Phase 2: Code Templates Migration
-- Add template support to question bank

-- Add template columns to question_bank
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS code_template TEXT,
ADD COLUMN IF NOT EXISTS function_signature TEXT,
ADD COLUMN IF NOT EXISTS starter_code JSONB DEFAULT '{}'::jsonb;

-- Add comment explaining the columns
COMMENT ON COLUMN question_bank.code_template IS 'Custom code template for this question (overrides default)';
COMMENT ON COLUMN question_bank.function_signature IS 'Function signature to be implemented';
COMMENT ON COLUMN question_bank.starter_code IS 'Language-specific starter code as JSON object';

-- Example of starter_code format:
-- {
--   "python": "def solution():\n    pass",
--   "javascript": "function solution() {\n    \n}",
--   "java": "public class Solution {\n    public void solution() {\n        \n    }\n}"
-- }

-- Add solution column for practice mode
ALTER TABLE question_bank
ADD COLUMN IF NOT EXISTS solution_code TEXT,
ADD COLUMN IF NOT EXISTS solution_explanation TEXT,
ADD COLUMN IF NOT EXISTS hints JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN question_bank.solution_code IS 'Reference solution code';
COMMENT ON COLUMN question_bank.solution_explanation IS 'Explanation of the solution approach';
COMMENT ON COLUMN question_bank.hints IS 'Array of progressive hints for students';

-- Example of hints format:
-- [
--   {"level": 1, "text": "Think about using a hash map"},
--   {"level": 2, "text": "Store complements as you iterate"},
--   {"level": 3, "text": "Check if target - current exists in map"}
-- ]

-- Create index for faster template queries
CREATE INDEX IF NOT EXISTS idx_question_bank_has_template 
ON question_bank ((code_template IS NOT NULL));

-- Migration complete
DO $$
BEGIN
  RAISE NOTICE 'Phase 2 Templates Migration Complete!';
  RAISE NOTICE 'Added columns: code_template, function_signature, starter_code, solution_code, solution_explanation, hints';
END $$;
