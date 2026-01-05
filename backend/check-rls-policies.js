require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkRLSPolicies() {
  console.log('🔍 Checking RLS Policies\n');
  console.log('='.repeat(60));
  
  // Test with service key (should work)
  console.log('\n1️⃣  Testing with SERVICE KEY (should work):\n');
  
  const tables = ['topics', 'question_topics'];
  
  for (const table of tables) {
    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ ${table}: ${error.message}`);
    } else {
      console.log(`✅ ${table}: ${count} rows accessible`);
    }
  }
  
  // Test the actual query
  console.log('\n2️⃣  Testing actual practice query:\n');
  
  const topicId = 'ea25c55b-3fc0-4b93-8b5a-461a0ea0f7f1'; // Arrays
  
  const { data: questionTopics, error: qtError } = await supabase
    .from('question_topics')
    .select('question_id')
    .eq('topic_id', topicId);
  
  if (qtError) {
    console.log('❌ Error getting question_topics:', qtError.message);
    console.log('   Details:', qtError);
  } else {
    console.log(`✅ Found ${questionTopics.length} question mappings`);
    
    if (questionTopics.length > 0) {
      const questionIds = questionTopics.map(qt => qt.question_id);
      
      const { data: questions, error: qError } = await supabase
        .from('question_bank')
        .select('id, title, difficulty_level, language')
        .in('id', questionIds)
        .limit(3);
      
      if (qError) {
        console.log('❌ Error getting questions:', qError.message);
      } else {
        console.log(`✅ Retrieved ${questions.length} questions`);
        console.log('\nSample questions:');
        questions.forEach(q => console.log(`  - ${q.title} (${q.difficulty_level})`));
      }
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('DIAGNOSIS:');
  console.log('='.repeat(60));
  console.log('\nIf you see ✅ above, the backend is working fine.');
  console.log('The issue is likely:');
  console.log('  1. RLS policies not applied in Supabase');
  console.log('  2. Frontend auth token issue');
  console.log('  3. CORS or network issue\n');
  console.log('Next step: Check browser console (F12) for the actual error\n');
}

checkRLSPolicies();
