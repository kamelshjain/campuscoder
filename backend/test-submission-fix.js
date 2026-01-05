/**
 * Test Submission Fix
 * Verifies that submissions can be saved without user_id column
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testSubmissionFix() {
  console.log('🧪 Testing Submission Fix...\n');

  try {
    // Step 1: Get an active test
    console.log('1️⃣ Finding an active test...');
    const { data: tests, error: testError } = await supabase
      .from('timed_tests')
      .select('id, student_id, questions')
      .eq('status', 'active')
      .limit(1);

    if (testError) {
      console.error('❌ Error finding test:', testError.message);
      return;
    }

    if (!tests || tests.length === 0) {
      console.log('⚠️  No active tests found. Creating a test first...');
      
      // Get a student user
      const { data: student } = await supabase
        .from('users')
        .select('id, college_id')
        .eq('role', 'student')
        .limit(1)
        .single();

      if (!student) {
        console.log('❌ No student users found');
        return;
      }

      // Get a question
      const { data: question } = await supabase
        .from('question_bank')
        .select('*')
        .limit(1)
        .single();

      if (!question) {
        console.log('❌ No questions found');
        return;
      }

      // Create test
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1);

      const { data: newTest, error: createError } = await supabase
        .from('timed_tests')
        .insert({
          student_id: student.id,
          college_id: student.college_id,
          difficulty_level: 'easy',
          questions: [{ question_id: question.id, title: question.title }],
          expires_at: expiresAt.toISOString(),
          status: 'active'
        })
        .select()
        .single();

      if (createError) {
        console.error('❌ Error creating test:', createError.message);
        return;
      }

      tests[0] = newTest;
      console.log('✅ Created test:', newTest.id);
    }

    const test = tests[0];
    const questionId = test.questions[0].question_id;

    console.log('✅ Found test:', test.id);
    console.log('   Question ID:', questionId);

    // Step 2: Try to save a submission WITHOUT user_id
    console.log('\n2️⃣ Saving submission (without user_id)...');
    const { data: submission, error: submissionError } = await supabase
      .from('timed_test_submissions')
      .upsert({
        test_id: test.id,
        question_id: questionId,
        code: 'def solution():\n    return "test"',
        test_results: [],
        score: 100,
        passed: true,
        visible_tests_passed: 2,
        visible_tests_total: 2,
        hidden_tests_passed: 8,
        hidden_tests_total: 8,
        is_final_submission: true,
        submitted_at: new Date().toISOString()
      })
      .select()
      .single();

    if (submissionError) {
      console.error('❌ Error saving submission:', submissionError);
      console.error('   Code:', submissionError.code);
      console.error('   Message:', submissionError.message);
      
      if (submissionError.code === 'PGRST204') {
        console.log('\n⚠️  Schema cache issue detected!');
        console.log('   The database columns exist but Supabase PostgREST cache is stale.');
        console.log('\n   Solutions:');
        console.log('   1. Wait 10-15 minutes for cache to refresh automatically');
        console.log('   2. Run this SQL in Supabase: NOTIFY pgrst, \'reload schema\';');
        console.log('   3. Restart your Supabase project (Settings → General → Restart)');
      }
      return;
    }

    console.log('✅ Submission saved successfully!');
    console.log('   Submission ID:', submission.id);
    console.log('   Score:', submission.score);
    console.log('   Visible tests:', submission.visible_tests_passed, '/', submission.visible_tests_total);
    console.log('   Hidden tests:', submission.hidden_tests_passed, '/', submission.hidden_tests_total);

    // Step 3: Verify we can read it back
    console.log('\n3️⃣ Reading submission back...');
    const { data: readSubmission, error: readError } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', test.id)
      .eq('question_id', questionId)
      .single();

    if (readError) {
      console.error('❌ Error reading submission:', readError.message);
      return;
    }

    console.log('✅ Submission read successfully!');
    console.log('   All fields present:', {
      score: readSubmission.score,
      passed: readSubmission.passed,
      visible_tests_passed: readSubmission.visible_tests_passed,
      hidden_tests_passed: readSubmission.hidden_tests_passed,
      is_final_submission: readSubmission.is_final_submission
    });

    console.log('\n🎉 ALL TESTS PASSED! Submission system is working!');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

testSubmissionFix();
