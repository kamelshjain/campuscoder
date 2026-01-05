require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkTestCases() {
  try {
    console.log('Checking question test cases...\n');
    
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('id, title, test_cases')
      .limit(3);
    
    if (error) {
      console.error('Error:', error);
      return;
    }
    
    if (!questions || questions.length === 0) {
      console.log('No questions found in database');
      return;
    }
    
    questions.forEach((q, idx) => {
      console.log(`Question ${idx + 1}: ${q.title}`);
      console.log(`  ID: ${q.id}`);
      console.log(`  test_cases: ${q.test_cases ? JSON.stringify(q.test_cases) : 'null'}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkTestCases();
