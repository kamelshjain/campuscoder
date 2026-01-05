require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Enhanced question templates with proper formatting
const questionEnhancements = {
  'Two Sum': {
    question: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

**Constraints:**
- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Only one valid answer exists.

**Example 1:**
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

**Example 2:**
Input: nums = [3,2,4], target = 6
Output: [1,2]

**Example 3:**
Input: nums = [3,3], target = 6
Output: [0,1]`,
    code_template: `public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here
        
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        
        // Test case 1
        int[] nums1 = {2, 7, 11, 15};
        int target1 = 9;
        int[] result1 = solution.twoSum(nums1, target1);
        System.out.println("[" + result1[0] + "," + result1[1] + "]");
    }
}`,
    function_signature: 'public int[] twoSum(int[] nums, int target)',
    hints: [
      'Try using a hash map to store numbers you\'ve seen',
      'For each number, check if (target - number) exists in the hash map',
      'The time complexity can be O(n) with this approach'
    ]
  },
  
  'Reverse String': {
    question: `Write a function that reverses a string. The input string is given as an array of characters s.

You must do this by modifying the input array in-place with O(1) extra memory.

**Constraints:**
- 1 <= s.length <= 10^5
- s[i] is a printable ascii character.

**Example 1:**
Input: s = ["h","e","l","l","o"]
Output: ["o","l","l","e","h"]

**Example 2:**
Input: s = ["H","a","n","n","a","h"]
Output: ["h","a","n","n","a","H"]`,
    code_template: `public class Solution {
    public void reverseString(char[] s) {
        // Write your code here
        
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        
        // Test case 1
        char[] s1 = {'h', 'e', 'l', 'l', 'o'};
        solution.reverseString(s1);
        System.out.println(s1);
    }
}`,
    function_signature: 'public void reverseString(char[] s)',
    hints: [
      'Use two pointers approach',
      'Start from both ends and swap characters',
      'Move pointers towards center'
    ]
  },
  
  'Palindrome Number': {
    question: `Given an integer x, return true if x is a palindrome, and false otherwise.

An integer is a palindrome when it reads the same forward and backward.

For example, 121 is a palindrome while 123 is not.

**Constraints:**
- -2^31 <= x <= 2^31 - 1

**Example 1:**
Input: x = 121
Output: true
Explanation: 121 reads as 121 from left to right and from right to left.

**Example 2:**
Input: x = -121
Output: false
Explanation: From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome.

**Example 3:**
Input: x = 10
Output: false
Explanation: Reads 01 from right to left. Therefore it is not a palindrome.

**Follow up:** Could you solve it without converting the integer to a string?`,
    code_template: `public class Solution {
    public boolean isPalindrome(int x) {
        // Write your code here
        
    }
    
    public static void main(String[] args) {
        Solution solution = new Solution();
        
        // Test case 1
        System.out.println(solution.isPalindrome(121));  // true
        System.out.println(solution.isPalindrome(-121)); // false
        System.out.println(solution.isPalindrome(10));   // false
    }
}`,
    function_signature: 'public boolean isPalindrome(int x)',
    hints: [
      'Negative numbers are not palindromes',
      'Try reversing half of the number',
      'Compare the first half with the reversed second half'
    ]
  }
};

async function updateQuestionFormat() {
  console.log('🔄 Updating Question Format\n');
  console.log('='.repeat(60));
  
  try {
    // Get all questions
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('*');
    
    if (error) throw error;
    
    console.log(`\nFound ${questions.length} questions to update\n`);
    
    let updated = 0;
    let skipped = 0;
    
    for (const question of questions) {
      const enhancement = questionEnhancements[question.title];
      
      if (enhancement) {
        console.log(`Updating: ${question.title}...`);
        
        const { error: updateError } = await supabase
          .from('question_bank')
          .update({
            question: enhancement.question,
            code_template: enhancement.code_template,
            function_signature: enhancement.function_signature,
            hints: enhancement.hints
          })
          .eq('id', question.id);
        
        if (updateError) {
          console.log(`  ❌ Error: ${updateError.message}`);
        } else {
          console.log(`  ✅ Updated`);
          updated++;
        }
      } else {
        console.log(`Skipping: ${question.title} (no enhancement template)`);
        skipped++;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total questions: ${questions.length}`);
    console.log(`Updated: ${updated}`);
    console.log(`Skipped: ${skipped}`);
    console.log('\n✅ Done!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateQuestionFormat();
