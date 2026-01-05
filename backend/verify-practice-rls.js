require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function verifyRLS() {
  console.log('🔍 Verifying Practice Mode RLS Policies\n');
  
  const tables = [
    { name: 'topics', description: 'Topics list' },
    { name: 'question_topics', description: 'Question-Topic mappings' },
    { name: 'practice_sessions', description: 'User practice sessions' },
    { name: 'user_topic_progress', description: 'User topic progress' },
    { name: 'question_hints', description: 'Question hints' },
    { name: 'question_solutions', description: 'Question solutions' }
  ];
  
  console.log('Checking table accessibility with service key...\n');
  
  for (const table of tables) {
    try {
      const { data, error, count } = await supabase
        .from(table.name)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`❌ ${table.name}: ${error.message}`);
      } else {
        console.log(`✅ ${table.name}: Accessible (${count || 0} rows)`);
      }
    } catch (err) {
      console.log(`❌ ${table.name}: ${err.message}`);
    }
  }
  
  console.log('\n📋 Checking RLS status...\n');
  
  // Check RLS status
  const { data: rlsStatus, error: rlsError } = await supabase
    .rpc('exec_sql', {
      sql_query: `
        SELECT 
          tablename,
          rowsecurity as rls_enabled
        FROM pg_tables
        WHERE schemaname = 'public'
        AND tablename IN ('topics', 'question_topics', 'practice_sessions', 'user_topic_progress', 'question_hints', 'question_solutions')
        ORDER BY tablename;
      `
    });
  
  if (rlsError) {
    console.log('⚠️  Could not check RLS status via RPC');
    console.log('   Please check manually in Supabase dashboard\n');
  }
  
  console.log('📋 Checking policies...\n');
  
  // Check policies
  const { data: policies, error: policiesError } = await supabase
    .rpc('exec_sql', {
      sql_query: `
        SELECT 
          tablename,
          policyname,
          cmd as operation
        FROM pg_policies
        WHERE schemaname = 'public'
        AND tablename IN ('topics', 'question_topics', 'practice_sessions', 'user_topic_progress', 'question_hints', 'question_solutions')
        ORDER BY tablename, policyname;
      `
    });
  
  if (policiesError) {
    console.log('⚠️  Could not check policies via RPC');
    console.log('   Please check manually in Supabase dashboard\n');
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('NEXT STEPS:');
  console.log('='.repeat(60));
  console.log('\nIf you see errors above, you need to:');
  console.log('1. Open Supabase Dashboard → SQL Editor');
  console.log('2. Run the SQL from: backend/src/db/fix-practice-rls.sql');
  console.log('3. See detailed instructions in: PRACTICE_RLS_FIX_INSTRUCTIONS.md\n');
}

verifyRLS();
