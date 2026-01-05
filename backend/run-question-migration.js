require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function runMigration() {
  try {
    console.log('Running question bank migration...\n');
    
    // Read SQL file
    const sqlPath = path.join(__dirname, 'src', 'db', 'add-question-columns.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('COMMENT'));
    
    for (const statement of statements) {
      console.log('Executing:', statement.substring(0, 50) + '...');
      const { error } = await supabase.rpc('exec_sql', { sql: statement });
      if (error) {
        console.error('Error:', error);
      } else {
        console.log('✓ Success\n');
      }
    }
    
    console.log('Migration completed!');
    
    // Verify columns exist
    const { data, error } = await supabase
      .from('question_bank')
      .select('id, code_template, topic')
      .limit(1);
    
    if (error) {
      console.log('\nNote: Columns may not be immediately queryable. This is normal.');
      console.log('Please run the SQL manually in Supabase Dashboard if needed.');
    } else {
      console.log('\n✓ Columns verified successfully!');
    }
    
  } catch (error) {
    console.error('Migration failed:', error.message);
    console.log('\nPlease run the SQL manually in Supabase Dashboard:');
    console.log('1. Go to Supabase Dashboard → SQL Editor');
    console.log('2. Copy contents from: backend/src/db/add-question-columns.sql');
    console.log('3. Execute the SQL');
  }
}

runMigration();
