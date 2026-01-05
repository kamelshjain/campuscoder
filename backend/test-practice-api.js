require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testPracticeAPI() {
  console.log('🧪 Testing Practice API\n');
  
  // Get a topic ID
  const { data: topics, error: topicsError } = await supabase
    .from('topics')
    .select('*')
    .limit(1);
  
  if (topicsError) {
    console.log('❌ Error fetching topics:', topicsError.message);
    return;
  }
  
  if (!topics || topics.length === 0) {
    console.log('❌ No topics found');
    return;
  }
  
  const topicId = topics[0].id;
  console.log(`✅ Testing with topic: ${topics[0].name} (${topicId})\n`);
  
  // Test the query that the API uses
  const { data, error } = await supabase
    .from('question_topics')
    .select(`
      question_id,
      question_bank (
        id,
        title,
        difficulty_level,
        language
      )
    `)
    .eq('topic_id', topicId);
  
  if (error) {
    console.log('❌ Error:', error.message);
    console.log('Error details:', error);
    return;
  }
  
  console.log(`✅ Found ${data.length} question mappings`);
  
  const questions = data.map(item => item.question_bank).filter(Boolean);
  console.log(`✅ Extracted ${questions.length} questions\n`);
  
  if (questions.length > 0) {
    console.log('Sample question:');
    console.log(JSON.stringify(questions[0], null, 2));
  } else {
    console.log('⚠️  No questions found for this topic');
  }
}

testPracticeAPI();
