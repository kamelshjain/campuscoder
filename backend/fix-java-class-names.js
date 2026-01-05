require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function fixJavaClassNames() {
  console.log('🔧 Fixing Java class names from Solution to Main...\n');

  try {
    // Get all questions with Java code templates containing "public class Solution"
    const { data: questions, error: fetchError } = await supabase
      .from('question_bank')
      .select('id, title, code_template, solution_code')
      .ilike('code_template', '%public class Solution%');

    if (fetchError) {
      console.error('❌ Error fetching questions:', fetchError);
      return;
    }

    if (!questions || questions.length === 0) {
      console.log('✅ No questions need fixing!');
      return;
    }

    console.log(`Found ${questions.length} questions to fix:\n`);

    let fixed = 0;
    let failed = 0;

    for (const question of questions) {
      try {
        const updates = {};
        
        // Fix code_template
        if (question.code_template && question.code_template.includes('public class Solution')) {
          updates.code_template = question.code_template.replace(/public class Solution/g, 'public class Main');
        }

        // Fix solution_code
        if (question.solution_code && question.solution_code.includes('public class Solution')) {
          updates.solution_code = question.solution_code.replace(/public class Solution/g, 'public class Main');
        }

        if (Object.keys(updates).length > 0) {
          const { error: updateError } = await supabase
            .from('question_bank')
            .update(updates)
            .eq('id', question.id);

          if (updateError) {
            console.error(`❌ Failed to update "${question.title}":`, updateError.message);
            failed++;
          } else {
            console.log(`✅ Fixed: ${question.title}`);
            fixed++;
          }
        }
      } catch (err) {
        console.error(`❌ Error processing "${question.title}":`, err.message);
        failed++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   Fixed: ${fixed}`);
    console.log(`   Failed: ${failed}`);
    console.log(`   Total: ${questions.length}`);

  } catch (error) {
    console.error('❌ Fatal error:', error);
  }
}

fixJavaClassNames();
