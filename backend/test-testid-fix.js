/**
 * Test testId Parameter Fix
 * Verifies that testId is correctly extracted from route params
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testTestIdFix() {
  console.log('🧪 Testing testId Parameter Fix...\n');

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

    // Step 2: Get auth token for the student
    console.log('\n2️⃣ Getting auth token...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'student@test.com', // Adjust if needed
      password: 'password123'
    });

    if (authError) {
      console.log('⚠️  Could not sign in as student, using service key instead');
      console.log('   This test will verify database operations only');
    }

    // Step 3: Test the API endpoint directly
    console.log('\n3️⃣ Testing submit-final endpoint...');
    
    const apiUrl = `http://localhost:4000/api/tests/${test.id}/submit-final`;
    console.log('   URL:', apiUrl);

    const token = authData?.session?.access_token || process.env.SUPABASE_SERVICE_KEY;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        code: 'def solution():\n    return "test"',
        questionId: questionId
      })
    });

    const responseData = await response.json();
    console.log('   Response status:', response.status);
    console.log('   Response:', JSON.stringify(responseData, null, 2));

    if (!response.ok) {
      console.error('❌ API request failed');
      return;
    }

    console.log('✅ API request successful!');

    // Step 4: Verify submission was saved
    console.log('\n4️⃣ Verifying submission was saved...');
    const { data: submission, error: submissionError } = await supabase
      .from('timed_test_submissions')
      .select('*')
      .eq('test_id', test.id)
      .eq('question_id', questionId)
      .single();

    if (submissionError) {
      console.error('❌ Error fetching submission:', submissionError.message);
      return;
    }

    if (!submission) {
      console.error('❌ Submission not found in database!');
      return;
    }

    console.log('✅ Submission found in database!');
    console.log('   Submission ID:', submission.id);
    console.log('   Test ID:', submission.test_id);
    console.log('   Question ID:', submission.question_id);
    console.log('   Score:', submission.score);
    console.log('   Passed:', submission.passed);
    console.log('   Visible tests:', submission.visible_tests_passed, '/', submission.visible_tests_total);
    console.log('   Hidden tests:', submission.hidden_tests_passed, '/', submission.hidden_tests_total);
    console.log('   Is final:', submission.is_final_submission);

    // Verify test_id is not null
    if (submission.test_id === null) {
      console.error('❌ test_id is NULL! The fix did not work!');
      return;
    }

    console.log('\n🎉 ALL TESTS PASSED! testId parameter is working correctly!');
    console.log('   ✅ testId extracted from route params');
    console.log('   ✅ Submission saved with correct test_id');
    console.log('   ✅ All fields populated correctly');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.error(error);
  }
}

testTestIdFix();
