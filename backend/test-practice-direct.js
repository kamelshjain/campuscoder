require('dotenv').config();

async function testPracticeAPI() {
  console.log('🧪 Testing Practice API Directly\n');
  
  // Test 1: Get topics
  console.log('1. Testing GET /api/practice/topics');
  try {
    const response = await fetch('http://localhost:4000/api/practice/topics', {
      headers: {
        'Authorization': 'Bearer test-token-will-fail'
      }
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.log('Error:', error.message);
  }
  
  console.log('\n2. Testing GET /api/practice/topics/:id/questions');
  try {
    const response = await fetch('http://localhost:4000/api/practice/topics/ea25c55b-3fc0-4b93-8b5a-461a0ea0f7f1/questions', {
      headers: {
        'Authorization': 'Bearer test-token-will-fail'
      }
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.log('Error:', error.message);
  }
}

testPracticeAPI();
