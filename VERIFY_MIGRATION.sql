-- Run this in Supabase to verify the migration worked

-- Check if columns exist in timed_test_submissions
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'timed_test_submissions'
ORDER BY ordinal_position;

-- Check if columns exist in question_bank
SELECT column_name, data_type
FROM information_schema.columns 
WHERE table_name = 'question_bank'
AND column_name IN ('visible_test_cases', 'hidden_test_cases');
