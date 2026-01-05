require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Use service key for testing (in production, frontend uses anon key)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testFrontendFlow() {
  console.log('🧪 Testing Frontend Flow\n');
  console.log('This simulates what your frontend does...\n');
  
  // Step 1: Get a session (simulate logged-in user)
  console.log('Step 1: Getting auth session...');
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session) {
    console.log('❌ No active session');
    console.log('⚠️  You need to be logged in for this test');
    console.log('   Go to http://localhost:3000/login first\n');
    
    // Try to create a test session
    console.log('Attempting to sign in with test credentials...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'test@example.com',
      password: 'password123'
    });
    
    if (signInError) {
      console.log('❌ Could not sign in:', signInError.message);
      console.log('\n💡 To test properly:');
      console.log('   1. Go to http://localhost:3000/login');
      console.log('   2. Log in with your credentials');
      console.log('   3. Then run this test again\n');
      return;
    }
    
    console.log('✅ Signed in successfully\n');
    var token = signInData.session.access_token;
  } else {
    console.log('✅ Found active session\n');
    var token = session.access_token;
  }
  
  console.log('Token:', token.substring(0, 30) + '...\n');
  
  // Step 2: Test topics endpoint
  console.log('Step 2: Fetching topics from API...');
  const topicsUrl = `${process.env.API_URL || 'http://localhost:4000'}/api/practice/topics`;
  console.log('URL:', topicsUrl);
  
  try {
    const topicsResponse = await fetch(topicsUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const topicsData = await topicsResponse.json();
    
    if (!topicsResponse.ok) {
      console.log('❌ Topics Error:', topicsData);
      console.log('Status:', topicsResponse.status);
      return;
    }
    
    console.log(`✅ Got ${topicsData.topics?.length || 0} topics\n`);
    
    if (topicsData.topics && topicsData.topics.length > 0) {
      const firstTopic = topicsData.topics[0];
      console.log('Sample topic:');
      console.log(`  Name: ${firstTopic.name}`);
      console.log(`  ID: ${firstTopic.id}`);
      console.log(`  Questions: ${firstTopic.questionCount}\n`);
      
      // Step 3: Test questions endpoint
      console.log('Step 3: Fetching questions for topic...');
      const questionsUrl = `${process.env.API_URL || 'http://localhost:4000'}/api/practice/topics/${firstTopic.id}/questions`;
      console.log('URL:', questionsUrl);
      
      const questionsResponse = await fetch(questionsUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const questionsData = await questionsResponse.json();
      
      if (!questionsResponse.ok) {
        console.log('❌ Questions Error:', questionsData);
        console.log('Status:', questionsResponse.status);
        return;
      }
      
      console.log(`✅ Got ${questionsData.questions?.length || 0} questions\n`);
      
      if (questionsData.questions && questionsData.questions.length > 0) {
        console.log('Sample question:');
        const q = questionsData.questions[0];
        console.log(`  Title: ${q.title}`);
        console.log(`  Difficulty: ${q.difficulty_level}`);
        console.log(`  Language: ${q.language}\n`);
      }
      
      console.log('✅ ALL TESTS PASSED! 🎉\n');
      console.log('Your practice mode should work now!');
      console.log('Go to: http://localhost:3000/practice\n');
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
    console.log('\nMake sure:');
    console.log('  - Backend is running (http://localhost:4000/health)');
    console.log('  - Frontend is running (http://localhost:3000)');
  }
}

testFrontendFlow();
