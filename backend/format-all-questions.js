require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Function to generate proper code template
function generateCodeTemplate(title, language = 'java') {
  const className = 'Solution';
  
  return `public class ${className} {
    // TODO: Implement your solution here
    
    public static void main(String[] args) {
        ${className} solution = new ${className}();
        
        // Test your solution here
        // Example:
        // int result = solution.methodName(input);
        // System.out.println(result);
    }
}`;
}

// Function to format question description
function formatQuestionDescription(question) {
  const { title, question: desc, difficulty_level, test_cases } = question;
  
  // Extract first test case as example
  const exampleCase = test_cases && test_cases.length > 0 ? test_cases[0] : null;
  
  let formatted = `# ${title}\n\n`;
  formatted += `${desc}\n\n`;
  formatted += `## Difficulty\n${difficulty_level.charAt(0).toUpperCase() + difficulty_level.slice(1)}\n\n`;
  
  if (exampleCase && !exampleCase.is_hidden) {
    formatted += `## Example\n`;
    formatted += `**Input:** ${exampleCase.input}\n`;
    formatted += `**Output:** ${exampleCase.expected_output}\n\n`;
  }
  
  formatted += `## Constraints\n`;
  formatted += `- Follow standard input/output format\n`;
  formatted += `- Optimize for both time and space complexity\n`;
  formatted += `- Handle edge cases appropriately\n\n`;
  
  formatted += `## Notes\n`;
  formatted += `- Read the problem carefully\n`;
  formatted += `- Think about the approach before coding\n`;
  formatted += `- Test with multiple test cases\n`;
  
  return formatted;
}

async function formatAllQuestions() {
  console.log('🔄 Formatting ALL Questions\n');
  console.log('='.repeat(60));
  
  try {
    // Get all questions
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('*');
    
    if (error) throw error;
    
    console.log(`\nFound ${questions.length} questions to format\n`);
    
    let updated = 0;
    let failed = 0;
    
    for (const question of questions) {
      console.log(`[${updated + 1}/${questions.length}] Formatting: ${question.title}...`);
      
      try {
        const formattedQuestion = formatQuestionDescription(question);
        const codeTemplate = generateCodeTemplate(question.title, question.language);
        
        const { error: updateError } = await supabase
          .from('question_bank')
          .update({
            question: formattedQuestion,
            code_template: codeTemplate
          })
          .eq('id', question.id);
        
        if (updateError) {
          console.log(`  ❌ Error: ${updateError.message}`);
          failed++;
        } else {
          console.log(`  ✅ Updated`);
          updated++;
        }
      } catch (err) {
        console.log(`  ❌ Exception: ${err.message}`);
        failed++;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total questions: ${questions.length}`);
    console.log(`✅ Successfully updated: ${updated}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Success rate: ${((updated/questions.length)*100).toFixed(1)}%`);
    console.log('\n✅ Done!\n');
    
  } catch (error) {
    console.error('❌ Fatal Error:', error.message);
    process.exit(1);
  }
}

// Run the script
formatAllQuestions();
