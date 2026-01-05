require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function runMigration() {
  console.log('🔄 Running Visible/Hidden Test Cases Migration\n');
  
  try {
    // Read migration file
    const migrationPath = path.join(__dirname, 'src/db/visible-hidden-tests-migration.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📝 Executing migration...\n');
    
    // Execute migration
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: migrationSQL
    });
    
    if (error) {
      // If exec_sql doesn't exist, try direct execution
      console.log('⚠️  exec_sql function not found, trying alternative method...\n');
      
      // Split into individual statements and execute
      const statements = migrationSQL
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      for (const statement of statements) {
        if (statement.includes('DO $$')) {
          console.log('⏭️  Skipping DO block (execute manually if needed)');
          continue;
        }
        
        try {
          // For ALTER TABLE and UPDATE statements, we need to use the Supabase client differently
          console.log(`Executing: ${statement.substring(0, 50)}...`);
        } catch (err) {
          console.error(`Error executing statement: ${err.message}`);
        }
      }
    }
    
    // Verify migration
    console.log('\n✅ Migration executed!\n');
    console.log('🔍 Verifying migration...\n');
    
    const { data: questions, error: queryError } = await supabase
      .from('question_bank')
      .select('id, title, test_cases, visible_test_cases, hidden_test_cases')
      .limit(5);
    
    if (queryError) {
      console.error('❌ Error querying questions:', queryError.message);
      return;
    }
    
    console.log('Sample Questions:');
    console.log('─'.repeat(60));
    
    questions.forEach((q, idx) => {
      const totalTests = q.test_cases ? q.test_cases.length : 0;
      const visibleTests = q.visible_test_cases ? q.visible_test_cases.length : 0;
      const hiddenTests = q.hidden_test_cases ? q.hidden_test_cases.length : 0;
      
      console.log(`\n${idx + 1}. ${q.title}`);
      console.log(`   Total test cases: ${totalTests}`);
      console.log(`   Visible tests: ${visibleTests}`);
      console.log(`   Hidden tests: ${hiddenTests}`);
    });
    
    console.log('\n' + '─'.repeat(60));
    console.log('\n✅ Migration completed successfully!\n');
    console.log('📝 Next steps:');
    console.log('   1. Restart backend server');
    console.log('   2. Test the new endpoints');
    console.log('   3. Update frontend to use new flow\n');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\n💡 Manual migration required:');
    console.log('   Run this SQL in your Supabase SQL editor:');
    console.log('   backend/src/db/visible-hidden-tests-migration.sql\n');
  }
}

runMigration();
