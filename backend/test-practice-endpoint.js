require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function testPracticeEndpoint() {
  console.log('🧪 Testing Practice Endpoint with Authentication\n');
  
  // First, try to sign in
  console.log('Step 1: Signing in...');
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'test@example.com', // Replace with your test user
    password: 'password123'     // Replace with your test password
  });
  
  if (authError) {
    console.log('❌ Auth Error:', authError.message);
    console.log('\n⚠️  Please update the email/password in this script with a valid user');
    return;
  }
  
  console.log('✅ Signed in successfully');
  const token = authData.session.access_token;
  console.log('Token:', token.substring(0, 20) + '...\n');
  
  // Test topics endpoint
  console.log('Step 2: Testing /api/practice/topics...');
  try {
    const response = await fetch(`${process.env.API_URL || 'http://localhost:4000'}/api/practice/topics`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.log('❌ Error:', data);
      return;
    }
    
    console.log(`✅ Got ${data.topics?.length || 0} topics\n`);
    
    if (data.topics && data.topics.length > 0) {
      const firstTopic = data.topics[0];
      console.log('First topic:', firstTopic.name);
      console.log('Topic ID:', firstTopic.id);
      console.log('Question count:', firstTopic.questionCount);
      
      // Test questions endpoint
      console.log('\nStep 3: Testing /api/practice/topics/:id/questions...');
      const questionsResponse = await fetch(
        `${process.env.API_URL || 'http://localhost:4000'}/api/practice/topics/${firstTopic.id}/questions`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const questionsData = await questionsResponse.json();
      
      if (!questionsResponse.ok) {
        console.log('❌ Error:', questionsData);
        return;
      }
      
      console.log(`✅ Got ${questionsData.questions?.length || 0} questions\n`);
      
      if (questionsData.questions && questionsData.questions.length > 0) {
        console.log('Sample question:');
        console.log(JSON.stringify(questionsData.questions[0], null, 2));
      }
    }
    
    console.log('\n✅ All tests passed!');
    
  } catch (error) {
    console.log('❌ Fetch Error:', error.message);
  }
}

testPracticeEndpoint();
