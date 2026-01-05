-- Add Sample Questions for Testing
-- Run this in Supabase SQL Editor

-- First, make sure we have a college
INSERT INTO colleges (name) 
VALUES ('Demo College')
ON CONFLICT (name) DO NOTHING;

-- Add sample questions
INSERT INTO question_bank (
  title, 
  description, 
  difficulty, 
  topic, 
  language, 
  test_cases,
  college_id
) VALUES
  -- Easy Questions
  (
    'Two Sum',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    'easy',
    'Arrays',
    'python',
    '[
      {"input": "[2,7,11,15], 9", "expected_output": "[0,1]"},
      {"input": "[3,2,4], 6", "expected_output": "[1,2]"},
      {"input": "[3,3], 6", "expected_output": "[0,1]"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Reverse String',
    'Write a function that reverses a string. The input string is given as an array of characters.',
    'easy',
    'Strings',
    'python',
    '[
      {"input": "hello", "expected_output": "olleh"},
      {"input": "world", "expected_output": "dlrow"},
      {"input": "python", "expected_output": "nohtyp"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'FizzBuzz',
    'Given an integer n, return a string array answer (1-indexed) where: answer[i] == "FizzBuzz" if i is divisible by 3 and 5, answer[i] == "Fizz" if i is divisible by 3, answer[i] == "Buzz" if i is divisible by 5, answer[i] == i (as a string) if none of the above conditions are true.',
    'easy',
    'Logic',
    'python',
    '[
      {"input": "3", "expected_output": "[\"1\",\"2\",\"Fizz\"]"},
      {"input": "5", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]"},
      {"input": "15", "expected_output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Valid Parentheses',
    'Given a string s containing just the characters ''('', '')'', ''{'', ''}'', ''['' and '']'', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets, Open brackets must be closed in the correct order.',
    'easy',
    'Stack',
    'python',
    '[
      {"input": "()", "expected_output": "true"},
      {"input": "()[]{}", "expected_output": "true"},
      {"input": "(]", "expected_output": "false"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  
  -- Medium Questions
  (
    'Palindrome Check',
    'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.',
    'medium',
    'Strings',
    'python',
    '[
      {"input": "A man, a plan, a canal: Panama", "expected_output": "true"},
      {"input": "race a car", "expected_output": "false"},
      {"input": "racecar", "expected_output": "true"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Binary Search',
    'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.',
    'medium',
    'Algorithms',
    'python',
    '[
      {"input": "[-1,0,3,5,9,12], 9", "expected_output": "4"},
      {"input": "[-1,0,3,5,9,12], 2", "expected_output": "-1"},
      {"input": "[5], 5", "expected_output": "0"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Longest Substring Without Repeating Characters',
    'Given a string s, find the length of the longest substring without repeating characters.',
    'medium',
    'Strings',
    'python',
    '[
      {"input": "abcabcbb", "expected_output": "3"},
      {"input": "bbbbb", "expected_output": "1"},
      {"input": "pwwkew", "expected_output": "3"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Container With Most Water',
    'You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.',
    'medium',
    'Arrays',
    'python',
    '[
      {"input": "[1,8,6,2,5,4,8,3,7]", "expected_output": "49"},
      {"input": "[1,1]", "expected_output": "1"},
      {"input": "[4,3,2,1,4]", "expected_output": "16"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  
  -- Hard Questions
  (
    'Merge Sort',
    'Implement the merge sort algorithm to sort an array of integers in ascending order.',
    'hard',
    'Algorithms',
    'python',
    '[
      {"input": "[5,2,8,1,9]", "expected_output": "[1,2,5,8,9]"},
      {"input": "[3,1,4,1,5,9,2,6]", "expected_output": "[1,1,2,3,4,5,6,9]"},
      {"input": "[1]", "expected_output": "[1]"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Median of Two Sorted Arrays',
    'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).',
    'hard',
    'Arrays',
    'python',
    '[
      {"input": "[1,3], [2]", "expected_output": "2.0"},
      {"input": "[1,2], [3,4]", "expected_output": "2.5"},
      {"input": "[0,0], [0,0]", "expected_output": "0.0"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Trapping Rain Water',
    'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    'hard',
    'Arrays',
    'python',
    '[
      {"input": "[0,1,0,2,1,0,1,3,2,1,2,1]", "expected_output": "6"},
      {"input": "[4,2,0,3,2,5]", "expected_output": "9"},
      {"input": "[4,2,3]", "expected_output": "1"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  ),
  (
    'Regular Expression Matching',
    'Given an input string s and a pattern p, implement regular expression matching with support for ''.'' and ''*'' where: ''.'' Matches any single character, ''*'' Matches zero or more of the preceding element.',
    'hard',
    'Strings',
    'python',
    '[
      {"input": "aa, a", "expected_output": "false"},
      {"input": "aa, a*", "expected_output": "true"},
      {"input": "ab, .*", "expected_output": "true"}
    ]'::jsonb,
    (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
  )
ON CONFLICT DO NOTHING;

-- Verify questions were added
SELECT 
  difficulty,
  COUNT(*) as question_count
FROM question_bank
WHERE college_id = (SELECT id FROM colleges WHERE name = 'Demo College' LIMIT 1)
GROUP BY difficulty
ORDER BY 
  CASE difficulty
    WHEN 'easy' THEN 1
    WHEN 'medium' THEN 2
    WHEN 'hard' THEN 3
  END;

-- Show success message
DO $$
BEGIN
  RAISE NOTICE 'Sample questions added successfully!';
  RAISE NOTICE 'Easy: 4 questions';
  RAISE NOTICE 'Medium: 4 questions';
  RAISE NOTICE 'Hard: 4 questions';
  RAISE NOTICE 'Total: 12 questions';
END $$;
