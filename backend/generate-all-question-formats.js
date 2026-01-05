require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Function to generate proper question format based on title
function generateQuestionFormat(title, currentQuestion) {
  const baseTemplate = {
    question: currentQuestion.question || `Solve the ${title} problem.`,
    code_template: currentQuestion.code_template || `public class Solution {
    public static void main(String[] args) {
        // Write your solution here
    }
}`,
    function_signature: null,
    hints: []
  };
  
  // Add proper formatting
  const formattedQuestion = `${baseTemplate.question}

**Difficulty:** ${currentQuestion.difficulty_level}

**Constraints:**
- Follow standard input/output format
- Optimize for time and space complexity

**Example:**
Input: (See test cases)
Output: (See expected output)

**Note:** Make sure to handle edge cases properly.`;
  
  return {
    ...baseTemplate,
    question: formattedQuestion
  };
}

async function updateAllQuestions() {
  console.log('🔄 Updating ALL Questions to Standard Format\n');
  console.log('='.repeat(60));
  
  try {
    // Get all questions
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('*');
    
    if (error) throw error;
    
    console.log(`\nFound ${questions.length} questions\n`);
    
    let updated = 0;
    let failed = 0;
    
    for (const question of questions) {
      console.log(`Processing: ${question.title}...`);
      
      const formatted = generateQuestionFormat(question.title, question);
      
      const { error: updateError } = await supabase
        .from('question_bank')
        .update({
          question: formatted.question,
          code_template: formatted.code_template
        })
        .eq('id', question.id);
      
      if (updateError) {
        console.log(`  ❌ Error: ${updateError.message}`);
        failed++;
      } else {
        console.log(`  ✅ Updated`);
        updated++;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total: ${questions.length}`);
    console.log(`✅ Updated: ${updated}`);
    console.log(`❌ Failed: ${failed}`);
    console.log('\n✅ All questions updated!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateAllQuestions();
