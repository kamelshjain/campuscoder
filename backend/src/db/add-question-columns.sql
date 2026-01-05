-- Add missing columns to question_bank table
-- Run this in Supabase SQL Editor

-- Add code_template column
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS code_template TEXT;

-- Add topic column
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS topic VARCHAR(100);

-- Update existing questions with default Java template
UPDATE question_bank 
SET code_template = 'public class Solution {
    public static void main(String[] args) {
        // Your code here
    }
}'
WHERE code_template IS NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_question_bank_difficulty ON question_bank(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_question_bank_college ON question_bank(college_id);
CREATE INDEX IF NOT EXISTS idx_question_bank_topic ON question_bank(topic);
CREATE INDEX IF NOT EXISTS idx_question_bank_language ON question_bank(language);

-- Add comment
COMMENT ON COLUMN question_bank.code_template IS 'Pre-filled code template for the question';
COMMENT ON COLUMN question_bank.topic IS 'Topic/category of the question (e.g., Arrays, Strings, etc.)';
