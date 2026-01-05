-- SQL script to update the test_cases column in question_bank table
-- Run this in the Supabase SQL Editor

-- 1. Add the test_cases column if it doesn't exist (idempotent)
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS test_cases JSONB DEFAULT '[]'::jsonb;

-- 2. Add a comment to describe the structure (optional but helpful)
COMMENT ON COLUMN question_bank.test_cases IS 'Array of test cases. Each object should have: input (string), expected_output (string), is_hidden (boolean).';

-- 3. Verify the column exists
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'question_bank' AND column_name = 'test_cases';
