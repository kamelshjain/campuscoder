require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testTopicQuestions() {
  console.log('🧪 Testing Topic Questions Endpoint\n');
  
  // Get a topic ID
  const { data: topics } = await supabase
    .from('topics')
    .select('*')
    .limit(1);
  
  if (!topics || topics.length === 0) {
    console.log('❌ No topics found');
    return;
  }
  
  const topicId = topics[0].id;
  console.log(`Testing with topic: ${topics[0].name} (${topicId})\n`);
  
  // Test the new query approach
  console.log('Step 1: Get question IDs for topic...');
  const { data: questionTopics, error: qtError } = await supabase
    .from('question_topics')
    .select('question_id')
    .eq('topic_id', topicId);
  
  if (qtError) {
    console.log('❌ Error:', qtError.message);
    return;
  }
  
  console.log(`✅ Found ${questionTopics.length} question IDs\n`);
  
  if (questionTopics.length === 0) {
    console.log('⚠️  No questions mapped to this topic');
    return;
  }
  
  const questionIds = questionTopics.map(qt => qt.question_id);
  
  console.log('Step 2: Fetch questions by IDs...');
  const { data: questions, error: questionsError } = await supabase
    .from('question_bank')
    .select('id, title, difficulty_level, language')
    .in('id', questionIds);
  
  if (questionsError) {
    console.log('❌ Error:', questionsError.message);
    return;
  }
  
  console.log(`✅ Fetched ${questions.length} questions\n`);
  
  if (questions.length > 0) {
    console.log('Sample question:');
    console.log(JSON.stringify(questions[0], null, 2));
  }
  
  console.log('\n✅ Test passed! The new query approach works.');
}

testTopicQuestions();
