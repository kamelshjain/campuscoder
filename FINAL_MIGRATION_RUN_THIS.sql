-- ============================================
-- FINAL MIGRATION - RUN THIS IN SUPABASE
-- ============================================
-- This does EVERYTHING:
-- 1. Adds visible/hidden test case columns
-- 2. Deletes all old questions
-- 3. Adds new sample questions with proper format
-- 4. Updates submission tracking
-- ============================================

-- Step 1: Add new columns to question_bank
ALTER TABLE question_bank
ADD COLUMN IF NOT EXISTS visible_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb;

-- Step 2: Add columns to timed_test_submissions
ALTER TABLE timed_test_submissions
ADD COLUMN IF NOT EXISTS visible_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS visible_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_passed INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS hidden_tests_total INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_final_submission BOOLEAN DEFAULT false;

-- Step 3: Create index
CREATE INDEX IF NOT EXISTS idx_timed_test_submissions_final 
ON timed_test_submissions(test_id, question_id, is_final_submission);

-- Step 4: Delete ALL old questions (clean slate)
DELETE FROM question_bank;

-- Step 5: Insert new sample questions with visible/hidden test cases

-- Question 1: Two Sum (Medium, JavaScript)
INSERT INTO question_bank (
  title, question, difficulty_level, language, 
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Two Sum',
  'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].',
  'medium',
  'javascript',
  '[
    {"input": "[2,7,11,15], 9", "expected_output": "[0,1]"},
    {"input": "[3,2,4], 6", "expected_output": "[1,2]"}
  ]'::jsonb,
  '[
    {"input": "[1,2,3,4], 5", "expected_output": "[1,2]"},
    {"input": "[0,0], 0", "expected_output": "[0,1]"},
    {"input": "[-1,-2,-3], -5", "expected_output": "[1,2]"},
    {"input": "[5,5,5,5], 10", "expected_output": "[0,1]"},
    {"input": "[1,1,1,1,1], 2", "expected_output": "[0,1]"}
  ]'::jsonb,
  'function twoSum(nums, target) {
    // Your code here
}',
  NOW()
);

-- Question 2: Reverse String (Easy, Python)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Reverse String',
  'Write a function that reverses a string. The input string is given as a string.

Example:
Input: "hello"
Output: "olleh"',
  'easy',
  'python',
  '[
    {"input": "hello", "expected_output": "olleh"},
    {"input": "world", "expected_output": "dlrow"}
  ]'::jsonb,
  '[
    {"input": "Campus", "expected_output": "supmaC"},
    {"input": "Coder", "expected_output": "redoC"},
    {"input": "a", "expected_output": "a"},
    {"input": "Python", "expected_output": "nohtyP"},
    {"input": "12345", "expected_output": "54321"}
  ]'::jsonb,
  'def reverse_string(s):
    # Your code here
    pass',
  NOW()
);

-- Question 3: Find Maximum (Easy, JavaScript)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Find Maximum',
  'Write a function that finds the maximum number in an array of integers.

Example:
Input: [1,5,3,9,2]
Output: 9',
  'easy',
  'javascript',
  '[
    {"input": "[1,5,3,9,2]", "expected_output": "9"},
    {"input": "[10,20,5]", "expected_output": "20"}
  ]'::jsonb,
  '[
    {"input": "[-1,-5,-3]", "expected_output": "-1"},
    {"input": "[100]", "expected_output": "100"},
    {"input": "[7,7,7]", "expected_output": "7"},
    {"input": "[-10,-20,-5]", "expected_output": "-5"},
    {"input": "[0,0,0]", "expected_output": "0"}
  ]'::jsonb,
  'function findMax(arr) {
    // Your code here
}',
  NOW()
);

-- Question 4: Palindrome Check (Medium, Python)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Palindrome Check',
  'Write a function that checks if a given string is a palindrome. Return True if it is, False otherwise.

A palindrome is a word that reads the same backward as forward.

Example:
Input: "racecar"
Output: True',
  'medium',
  'python',
  '[
    {"input": "racecar", "expected_output": "True"},
    {"input": "hello", "expected_output": "False"}
  ]'::jsonb,
  '[
    {"input": "a", "expected_output": "True"},
    {"input": "ab", "expected_output": "False"},
    {"input": "madam", "expected_output": "True"},
    {"input": "noon", "expected_output": "True"},
    {"input": "python", "expected_output": "False"}
  ]'::jsonb,
  'def is_palindrome(s):
    # Your code here
    pass',
  NOW()
);

-- Question 5: Binary Search (Hard, JavaScript)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Binary Search',
  'Implement binary search algorithm. Given a sorted array and a target value, return the index if found, otherwise return -1.

Example:
Input: arr = [1,2,3,4,5], target = 3
Output: 2',
  'hard',
  'javascript',
  '[
    {"input": "[1,2,3,4,5], 3", "expected_output": "2"},
    {"input": "[1,5,9,13], 5", "expected_output": "1"}
  ]'::jsonb,
  '[
    {"input": "[1,2,3], 4", "expected_output": "-1"},
    {"input": "[1], 1", "expected_output": "0"},
    {"input": "[1,2,3,4,5,6,7,8,9,10], 7", "expected_output": "6"},
    {"input": "[2,4,6,8,10], 5", "expected_output": "-1"},
    {"input": "[1,3,5,7,9,11,13,15], 15", "expected_output": "7"}
  ]'::jsonb,
  'function binarySearch(arr, target) {
    // Your code here
}',
  NOW()
);

-- Question 6: Fibonacci (Medium, Python)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Fibonacci',
  'Write a function to calculate the nth Fibonacci number. The Fibonacci sequence is: 0, 1, 1, 2, 3, 5, 8, 13, 21...

Example:
Input: 5
Output: 5',
  'medium',
  'python',
  '[
    {"input": "5", "expected_output": "5"},
    {"input": "7", "expected_output": "13"}
  ]'::jsonb,
  '[
    {"input": "10", "expected_output": "55"},
    {"input": "1", "expected_output": "1"},
    {"input": "0", "expected_output": "0"},
    {"input": "15", "expected_output": "610"},
    {"input": "20", "expected_output": "6765"}
  ]'::jsonb,
  'def fibonacci(n):
    # Your code here
    pass',
  NOW()
);

-- Question 7: Valid Parentheses (Medium, JavaScript)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Valid Parentheses',
  'Given a string containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets
2. Open brackets must be closed in the correct order

Example:
Input: "()"
Output: true',
  'medium',
  'javascript',
  '[
    {"input": "()", "expected_output": "true"},
    {"input": "()[]{}", "expected_output": "true"}
  ]'::jsonb,
  '[
    {"input": "(]", "expected_output": "false"},
    {"input": "([)]", "expected_output": "false"},
    {"input": "{[]}", "expected_output": "true"},
    {"input": "((", "expected_output": "false"},
    {"input": "", "expected_output": "true"}
  ]'::jsonb,
  'function isValid(s) {
    // Your code here
}',
  NOW()
);

-- Question 8: Merge Sorted Arrays (Easy, Python)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Merge Sorted Arrays',
  'Given two sorted integer arrays nums1 and nums2, merge nums2 into nums1 as one sorted array and return it.

Example:
Input: nums1 = [1,2,3], nums2 = [2,5,6]
Output: [1,2,2,3,5,6]',
  'easy',
  'python',
  '[
    {"input": "[1,2,3], [2,5,6]", "expected_output": "[1,2,2,3,5,6]"},
    {"input": "[1], [2]", "expected_output": "[1,2]"}
  ]'::jsonb,
  '[
    {"input": "[], [1]", "expected_output": "[1]"},
    {"input": "[1], []", "expected_output": "[1]"},
    {"input": "[1,3,5], [2,4,6]", "expected_output": "[1,2,3,4,5,6]"},
    {"input": "[0], [1]", "expected_output": "[0,1]"},
    {"input": "[-1,0,1], [-2,2]", "expected_output": "[-2,-1,0,1,2]"}
  ]'::jsonb,
  'def merge_arrays(nums1, nums2):
    # Your code here
    pass',
  NOW()
);

-- Question 9: FizzBuzz (Easy, JavaScript)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'FizzBuzz',
  'Write a function that returns an array of strings from 1 to n, where:
- For multiples of 3, add "Fizz" instead of the number
- For multiples of 5, add "Buzz" instead of the number
- For multiples of both 3 and 5, add "FizzBuzz"

Example:
Input: 5
Output: ["1","2","Fizz","4","Buzz"]',
  'easy',
  'javascript',
  '[
    {"input": "5", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]"},
    {"input": "3", "expected_output": "[\"1\",\"2\",\"Fizz\"]"}
  ]'::jsonb,
  '[
    {"input": "15", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]"},
    {"input": "1", "expected_output": "[\"1\"]"},
    {"input": "10", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\"]"},
    {"input": "20", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\",\"16\",\"17\",\"Fizz\",\"19\",\"Buzz\"]"},
    {"input": "30", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\",\"16\",\"17\",\"Fizz\",\"19\",\"Buzz\",\"Fizz\",\"22\",\"23\",\"Fizz\",\"Buzz\",\"26\",\"Fizz\",\"28\",\"29\",\"FizzBuzz\"]"}
  ]'::jsonb,
  'function fizzBuzz(n) {
    // Your code here
}',
  NOW()
);

-- Question 10: Sum Array (Easy, Python)
INSERT INTO question_bank (
  title, question, difficulty_level, language,
  visible_test_cases, hidden_test_cases,
  code_template, created_at
) VALUES (
  'Sum Array',
  'Write a function that returns the sum of all numbers in an array.

Example:
Input: [1,2,3,4,5]
Output: 15',
  'easy',
  'python',
  '[
    {"input": "[1,2,3,4,5]", "expected_output": "15"},
    {"input": "[10,20,30]", "expected_output": "60"}
  ]'::jsonb,
  '[
    {"input": "[-5,5,10]", "expected_output": "10"},
    {"input": "[0,0,0]", "expected_output": "0"},
    {"input": "[100]", "expected_output": "100"},
    {"input": "[-1,-2,-3]", "expected_output": "-6"},
    {"input": "[1,1,1,1,1,1,1,1,1,1]", "expected_output": "10"}
  ]'::jsonb,
  'def sum_array(arr):
    # Your code here
    pass',
  NOW()
);

-- Step 6: Add comments
COMMENT ON COLUMN question_bank.visible_test_cases IS 'Test cases shown during test (typically 2)';
COMMENT ON COLUMN question_bank.hidden_test_cases IS 'Test cases shown only after submission (typically 5-8)';
COMMENT ON COLUMN timed_test_submissions.is_final_submission IS 'True if this is the final submission, false if just running visible tests';

-- Step 7: Verify migration
SELECT 
  COUNT(*) as total_questions,
  COUNT(*) FILTER (WHERE jsonb_array_length(visible_test_cases) > 0) as with_visible,
  COUNT(*) FILTER (WHERE jsonb_array_length(hidden_test_cases) > 0) as with_hidden,
  SUM(jsonb_array_length(visible_test_cases)) as total_visible_tests,
  SUM(jsonb_array_length(hidden_test_cases)) as total_hidden_tests
FROM question_bank;

-- Expected output:
-- total_questions: 10
-- with_visible: 10
-- with_hidden: 10
-- total_visible_tests: 20 (2 per question)
-- total_hidden_tests: 50 (5 per question)
