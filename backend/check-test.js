// Check if a specific test exists
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTest() {
  try {
    const testId = process.argv[2];
    
    if (!testId) {
      console.log('Usage: node check-test.js <test-id>');
      console.log('\nChecking recent tests instead...\n');
      
      // Show recent tests
      const { data: tests, error } = await supabase
        .from('timed_tests')
        .select('id, student_id, difficulty_level, status, started_at, expires_at')
        .order('started_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
      }

      if (!tests || tests.length === 0) {
        console.log('❌ No tests found in database');
        process.exit(0);
      }

      console.log(`📊 Recent Tests (${tests.length}):\n`);
      tests.forEach((t, i) => {
        console.log(`${i + 1}. ID: ${t.id}`);
        console.log(`   Student: ${t.student_id}`);
        console.log(`   Difficulty: ${t.difficulty_level}`);
        console.log(`   Status: ${t.status}`);
        console.log(`   Started: ${new Date(t.started_at).toLocaleString()}`);
        console.log(`   Expires: ${new Date(t.expires_at).toLocaleString()}`);
        console.log('');
      });

      return;
    }

    console.log(`🔍 Checking test: ${testId}\n`);

    const { data: test, error } = await supabase
      .from('timed_tests')
      .select('*')
      .eq('id', testId)
      .single();

    if (error) {
      console.error('❌ Error:', error.message);
      if (error.code === 'PGRST116') {
        console.log('\n💡 Test not found in database');
      }
      process.exit(1);
    }

    console.log('✅ Test found!\n');
    console.log('Test Details:');
    console.log(`  ID: ${test.id}`);
    console.log(`  Student ID: ${test.student_id}`);
    console.log(`  College ID: ${test.college_id}`);
    console.log(`  Difficulty: ${test.difficulty_level}`);
    console.log(`  Status: ${test.status}`);
    console.log(`  Started: ${new Date(test.started_at).toLocaleString()}`);
    console.log(`  Expires: ${new Date(test.expires_at).toLocaleString()}`);
    console.log(`  Questions: ${test.questions?.length || 0}`);

    if (test.questions && test.questions.length > 0) {
      console.log('\nQuestions:');
      test.questions.forEach((q, i) => {
        console.log(`  ${i + 1}. ${q.title} (${q.language})`);
      });
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

checkTest();
