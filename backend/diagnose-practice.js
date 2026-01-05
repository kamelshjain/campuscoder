require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function diagnose() {
  console.log('🔍 PRACTICE MODE DIAGNOSTIC\n');
  console.log('='.repeat(60));
  
  // 1. Check if tables exist
  console.log('\n1️⃣  Checking if tables exist...\n');
  
  const tables = [
    'topics',
    'question_topics',
    'practice_sessions',
    'user_topic_progress',
    'question_hints',
    'question_solutions'
  ];
  
  for (const table of tables) {
    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    
    if (error) {
      console.log(`❌ ${table}: ${error.message}`);
    } else {
      console.log(`✅ ${table}: ${count || 0} rows`);
    }
  }
  
  // 2. Check if topics have questions
  console.log('\n2️⃣  Checking topic-question mappings...\n');
  
  const { data: topicsWithQuestions } = await supabase
    .from('topics')
    .select('id, name')
    .limit(5);
  
  if (topicsWithQuestions) {
    for (const topic of topicsWithQuestions) {
      const { count } = await supabase
        .from('question_topics')
        .select('*', { count: 'exact', head: true })
        .eq('topic_id', topic.id);
      
      console.log(`${topic.name}: ${count || 0} questions`);
    }
  }
  
  // 3. Test the actual query used by the API
  console.log('\n3️⃣  Testing API query logic...\n');
  
  const { data: firstTopic } = await supabase
    .from('topics')
    .select('*')
    .limit(1)
    .single();
  
  if (firstTopic) {
    console.log(`Testing with topic: ${firstTopic.name} (${firstTopic.id})`);
    
    // Step 1: Get question IDs
    const { data: questionTopics, error: qtError } = await supabase
      .from('question_topics')
      .select('question_id')
      .eq('topic_id', firstTopic.id);
    
    if (qtError) {
      console.log('❌ Error getting question IDs:', qtError.message);
    } else {
      console.log(`✅ Found ${questionTopics.length} question IDs`);
      
      if (questionTopics.length > 0) {
        const questionIds = questionTopics.map(qt => qt.question_id);
        
        // Step 2: Get questions
        const { data: questions, error: qError } = await supabase
          .from('question_bank')
          .select('id, title, difficulty_level, language')
          .in('id', questionIds);
        
        if (qError) {
          console.log('❌ Error getting questions:', qError.message);
        } else {
          console.log(`✅ Retrieved ${questions.length} questions`);
          if (questions.length > 0) {
            console.log('\nSample question:');
            console.log(JSON.stringify(questions[0], null, 2));
          }
        }
      }
    }
  }
  
  // 4. Check RLS policies (this might fail, that's ok)
  console.log('\n4️⃣  Checking RLS policies...\n');
  
  const { data: policies, error: policyError } = await supabase
    .rpc('exec_sql', {
      sql_query: `
        SELECT tablename, policyname, cmd
        FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename IN ('topics', 'question_topics')
        ORDER BY tablename, policyname;
      `
    });
  
  if (policyError) {
    console.log('⚠️  Cannot check policies via RPC (this is normal)');
    console.log('   You need to check manually in Supabase dashboard');
  } else if (policies && policies.length > 0) {
    console.log('Found policies:');
    policies.forEach(p => {
      console.log(`  - ${p.tablename}.${p.policyname} (${p.cmd})`);
    });
  } else {
    console.log('⚠️  No policies found - this is the problem!');
  }
  
  // 5. Summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log('\nIf you see ❌ errors above, here\'s what to do:\n');
  console.log('1. Open Supabase Dashboard → SQL Editor');
  console.log('2. Copy ALL contents from: QUICK_FIX_PRACTICE_RLS.sql');
  console.log('3. Paste and run in SQL Editor');
  console.log('4. Refresh your frontend page\n');
  console.log('The SQL file is in the root directory of your project.');
  console.log('='.repeat(60) + '\n');
}

diagnose();
