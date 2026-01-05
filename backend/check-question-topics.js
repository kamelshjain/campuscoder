require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkQuestionTopics() {
  console.log('🔍 Checking question-topic mappings...\n');
  
  // Get topics with question counts
  const { data: topics, error: topicsError } = await supabase
    .from('topics')
    .select('*')
    .order('display_order');
  
  if (topicsError) {
    console.log('❌ ERROR fetching topics:', topicsError.message);
    return;
  }
  
  console.log(`Found ${topics.length} topics\n`);
  
  for (const topic of topics) {
    const { count, error } = await supabase
      .from('question_topics')
      .select('*', { count: 'exact', head: true })
      .eq('topic_id', topic.id);
    
    if (error) {
      console.log(`❌ ${topic.icon} ${topic.name}: ERROR - ${error.message}`);
    } else {
      const status = count > 0 ? '✅' : '⚠️ ';
      console.log(`${status} ${topic.icon} ${topic.name}: ${count} questions`);
    }
  }
  
  // Check total mappings
  const { count: totalMappings } = await supabase
    .from('question_topics')
    .select('*', { count: 'exact', head: true });
  
  console.log(`\n📊 Total question-topic mappings: ${totalMappings}`);
  
  if (totalMappings === 0) {
    console.log('\n💡 No questions are mapped to topics yet!');
    console.log('   Questions need to be tagged with topics.');
    console.log('   You can do this by:');
    console.log('   1. Updating existing questions with topic tags');
    console.log('   2. Running a script to auto-assign topics based on tags');
  }
}

checkQuestionTopics();
