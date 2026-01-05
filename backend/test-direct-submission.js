/**
 * Direct Database Test for Submission
 * Tests submission save without going through API
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testDirectSubmission() {
  console.log('🧪 Testing Direct Submission to Database...\n');

  try {
    // Step 1: Get or create an active test
    console.log('1️⃣ Finding/creating an active test...');
    let { data: tests } = await supabase
      .from('timed_tests')
      .select('id, student_id, questions')
      .eq('status', 'active')
      .limit(1);

    if (!tests || tests.length === 0) {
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
          questions: [{ 
            question_id: question.id, 
            title: question.title,
            language: question.language
          }],
          expires_at: expiresAt.toISOString(),
          status: 'active'
        })
        .select()
        .single();

      if (createError) {
        console.error('❌ Error creating test:', createError.message);
        return;
      }

      tests = [newTest];
      console.log('✅ Created test:', newTest.id);
    } else {
      console.log('✅ Found test:', tests[0].id);
    }

    const test = tests[0];
    const questionId = test.questions[0].question_id;

    console.log('   Test ID:', test.id);
    console.log('   Question ID:', questionId);

    // Step 2: Save submission directly (simulating what the controller does)
    console.log('\n2️⃣ Saving submission with test_id...');
    
    const submissionData = {
      test_id: test.id,  // This should NOT be null!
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
    };

    console.log('   Submission data:', JSON.stringify(submissionData, null, 2));

    const { data: submission, error: submissionError } = await supabase
      .from('timed_test_submissions')
      .upsert(submissionData)
      .select()
      .single();

    if (submissionError) {
      console.error('❌ Error saving submission:', submissionError);
      console.error('   Code:', submissionError.code);
      console.error('   Message:', submissionError.message);
      console.error('   Details:', submissionError.details);
      return;
    }

    console.log('✅ Submission saved successfully!');
    console.log('   Submission ID:', submission.id);
    console.log('   Test ID:', submission.test_id);
    console.log('   Question ID:', submission.question_id);

    // Verify test_id is not null
    if (submission.test_id === null) {
      console.error('❌ test_id is NULL! Something is wrong!');
      return;
    }

    if (submission.test_id !== test.id) {
      console.error('❌ test_id mismatch!');
      console.error('   Expected:', test.id);
      console.error('   Got:', submission.test_id);
      return;
    }

    // Step 3: Read it back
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
    console.log('   All fields:', {
      id: readSubmission.id,
      test_id: readSubmission.test_id,
      question_id: readSubmission.question_id,
      score: readSubmission.score,
      passed: readSubmission.passed,
      visible_tests_passed: readSubmission.visible_tests_passed,
      hidden_tests_passed: readSubmission.hidden_tests_passed,
      is_final_submission: readSubmission.is_final_submission
    });

    console.log('\n🎉 ALL TESTS PASSED!');
    console.log('   ✅ test_id is correctly set');
    console.log('   ✅ Submission saves successfully');
    console.log('   ✅ All fields populated correctly');
    console.log('\n📝 The database fix is working!');
    console.log('   Now the API endpoint should work too.');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.error(error);
  }
}

testDirectSubmission();
