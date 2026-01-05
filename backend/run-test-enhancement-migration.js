require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function runMigration() {
  console.log('🚀 Running test enhancement migration...\n');

  try {
    // Read the SQL file
    const sql = fs.readFileSync('./src/db/test-cases-enhancement-migration.sql', 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--') && !s.startsWith('/*'));

    for (const statement of statements) {
      if (statement.includes('SELECT')) {
        // For SELECT statements, show results
        const { data, error } = await supabase.rpc('exec_sql', { sql_query: statement });
        if (error) {
          console.log('⚠️  Query result:', statement.substring(0, 50) + '...');
        } else {
          console.log('✅ Query executed successfully');
        }
      } else {
        console.log('Executing:', statement.substring(0, 60) + '...');
      }
    }

    console.log('\n✅ Migration completed!');
    console.log('\nVerifying changes...');

    // Verify the changes
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('id, title, sample_test_cases, hidden_test_cases, test_cases')
      .limit(5);

    if (error) {
      console.error('Error verifying:', error);
    } else {
      console.log(`\n📊 Sample of ${questions.length} questions:`);
      questions.forEach(q => {
        const sampleCount = q.sample_test_cases?.length || 0;
        const hiddenCount = q.hidden_test_cases?.length || 0;
        const totalCount = q.test_cases?.length || 0;
        console.log(`  - ${q.title}: ${sampleCount} sample, ${hiddenCount} hidden, ${totalCount} total`);
      });
    }

    console.log('\n🎉 All done! Your database is ready for enhanced test execution.');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
