-- Migration: Add sample and hidden test cases support
-- This allows questions to have visible sample tests and hidden evaluation tests

-- Add new columns for sample and hidden test cases
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS sample_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS code_template TEXT,
ADD COLUMN IF NOT EXISTS function_signature TEXT,
ADD COLUMN IF NOT EXISTS constraints TEXT,
ADD COLUMN IF NOT EXISTS examples JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS company_tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS follow_up_questions TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS related_questions UUID[] DEFAULT '{}';

-- Migrate existing test_cases to hidden_test_cases
-- Only migrate if hidden_test_cases is empty
UPDATE question_bank 
SET hidden_test_cases = test_cases
WHERE hidden_test_cases = '[]'::jsonb 
  AND test_cases IS NOT NULL 
  AND test_cases != '[]'::jsonb;

-- Add comment explaining the columns
COMMENT ON COLUMN question_bank.sample_test_cases IS 'Visible test cases shown to students for debugging';
COMMENT ON COLUMN question_bank.hidden_test_cases IS 'Hidden test cases used for evaluation only';
COMMENT ON COLUMN question_bank.code_template IS 'Pre-filled code template for the question';
COMMENT ON COLUMN question_bank.function_signature IS 'Function signature students need to implement';
COMMENT ON COLUMN question_bank.constraints IS 'Problem constraints (e.g., 1 <= n <= 10^5)';
COMMENT ON COLUMN question_bank.examples IS 'Example inputs and outputs with explanations';
COMMENT ON COLUMN question_bank.tags IS 'Topic tags (e.g., Array, DP, Graph)';
COMMENT ON COLUMN question_bank.company_tags IS 'Company tags (e.g., Google, Amazon)';

-- Create index on tags for faster filtering
CREATE INDEX IF NOT EXISTS idx_question_bank_tags ON question_bank USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_question_bank_company_tags ON question_bank USING GIN (company_tags);

-- Sample data: Update a question with sample and hidden test cases
-- This is an example - adjust based on your actual data
/*
UPDATE question_bank 
SET 
  sample_test_cases = '[
    {"input": "5", "expected_output": "120"},
    {"input": "3", "expected_output": "6"}
  ]'::jsonb,
  hidden_test_cases = '[
    {"input": "0", "expected_output": "1"},
    {"input": "1", "expected_output": "1"},
    {"input": "10", "expected_output": "3628800"},
    {"input": "7", "expected_output": "5040"}
  ]'::jsonb,
  code_template = 'public class Solution {
    public static int factorial(int n) {
        // Write your code here
        
    }
    
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(factorial(n));
    }
}',
  tags = ARRAY['Math', 'Recursion'],
  company_tags = ARRAY['Google', 'Amazon'],
  constraints = '0 <= n <= 12'
WHERE title = 'Factorial';
*/

-- Verify the migration
SELECT 
  id,
  title,
  jsonb_array_length(COALESCE(sample_test_cases, '[]'::jsonb)) as sample_count,
  jsonb_array_length(COALESCE(hidden_test_cases, '[]'::jsonb)) as hidden_count,
  jsonb_array_length(COALESCE(test_cases, '[]'::jsonb)) as total_count
FROM question_bank
LIMIT 10;
