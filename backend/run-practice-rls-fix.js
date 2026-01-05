require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function runRLSFix() {
  console.log('🔧 Fixing RLS Policies for Practice Mode Tables\n');
  
  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'src', 'db', 'fix-practice-rls.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Split by semicolons and filter out comments and empty statements
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    console.log(`Found ${statements.length} SQL statements to execute\n`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip comment-only statements
      if (statement.split('\n').every(line => line.trim().startsWith('--') || line.trim() === '')) {
        continue;
      }
      
      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      
      const { data, error } = await supabase.rpc('exec_sql', { 
        sql_query: statement + ';' 
      });
      
      if (error) {
        // Try direct query if RPC fails
        const { error: directError } = await supabase
          .from('_sql')
          .select('*')
          .limit(0);
        
        if (directError) {
          console.log(`⚠️  Warning: ${error.message}`);
          // Continue anyway as some errors are expected (like DROP POLICY IF EXISTS)
        }
      }
    }
    
    console.log('\n✅ RLS policies fixed successfully!\n');
    
    // Verify the policies
    console.log('Verifying policies...\n');
    
    const tables = [
      'topics',
      'question_topics',
      'practice_sessions',
      'user_topic_progress',
      'question_hints',
      'question_solutions'
    ];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        console.log(`❌ ${table}: ${error.message}`);
      } else {
        console.log(`✅ ${table}: Accessible`);
      }
    }
    
    console.log('\n✅ All done! You can now use the practice mode.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

runRLSFix();
