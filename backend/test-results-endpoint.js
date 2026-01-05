/**
 * Test the results endpoint
 */

const axios = require('axios');

async function testResultsEndpoint() {
  console.log('🧪 Testing Results Endpoint...\n');
  
  try {
    // First, login
    console.log('1. Logging in...');
    const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Logged in successfully\n');
    
    // Get test history to find a test ID
    console.log('2. Fetching test history...');
    const historyResponse = await axios.get(
      'http://localhost:4000/api/tests/history',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    if (!historyResponse.data.tests || historyResponse.data.tests.length === 0) {
      console.log('❌ No tests found in history');
      console.log('Please complete a test first!');
      return;
    }
    
    const testId = historyResponse.data.tests[0].id;
    console.log(`✅ Found test ID: ${testId}\n`);
    
    // Get test results
    console.log('3. Fetching test results...');
    const resultsResponse = await axios.get(
      `http://localhost:4000/api/tests/${testId}/results`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ Results fetched successfully!\n');
    console.log('Results Summary:');
    console.log('- Status:', resultsResponse.data.results.status);
    console.log('- Score:', resultsResponse.data.results.statistics.score_percentage + '%');
    console.log('- Questions:', resultsResponse.data.results.statistics.passed_questions + '/' + resultsResponse.data.results.statistics.total_questions);
    console.log('- Time Taken:', resultsResponse.data.results.time_taken_minutes + ' minutes');
    console.log('\nQuestions:');
    resultsResponse.data.results.questions.forEach((q, idx) => {
      console.log(`  ${idx + 1}. ${q.title}`);
      console.log(`     Submitted: ${q.submitted ? 'Yes' : 'No'}`);
      console.log(`     Passed: ${q.passed ? 'Yes' : 'No'}`);
      if (q.visible_tests_total !== undefined) {
        console.log(`     Visible: ${q.visible_tests_passed}/${q.visible_tests_total}`);
        console.log(`     Hidden: ${q.hidden_tests_passed}/${q.hidden_tests_total}`);
      }
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testResultsEndpoint();
