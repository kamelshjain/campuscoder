require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkActiveTests() {
  try {
    console.log('Checking for active tests...\n');
    
    const { data: tests, error } = await supabase
      .from('timed_tests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (error) {
      console.error('Error fetching tests:', error);
      return;
    }
    
    console.log(`Found ${tests.length} recent tests:\n`);
    
    tests.forEach((test, index) => {
      console.log(`Test ${index + 1}:`);
      console.log(`  ID: ${test.id}`);
      console.log(`  Student ID: ${test.student_id}`);
      console.log(`  Status: ${test.status}`);
      console.log(`  Difficulty: ${test.difficulty_level}`);
      console.log(`  Started: ${test.started_at}`);
      console.log(`  Expires: ${test.expires_at}`);
      console.log(`  Questions: ${test.questions ? test.questions.length : 0}`);
      console.log('');
    });
    
    const activeTests = tests.filter(t => t.status === 'active');
    console.log(`Active tests: ${activeTests.length}`);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkActiveTests();
