require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function addColumns() {
  console.log('🚀 Adding test enhancement columns...\n');

  try {
    // Check if columns already exist
    const { data: existing, error: checkError } = await supabase
      .from('question_bank')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error('Error checking table:', checkError);
      return;
    }

    console.log('✅ Table exists, proceeding with column additions...\n');

    // Since we can't run ALTER TABLE directly, we'll use a workaround
    // We'll update the schema through Supabase dashboard or use raw SQL

    console.log('📝 Please run the following SQL in your Supabase SQL Editor:\n');
    console.log('----------------------------------------');
    console.log(`
ALTER TABLE question_bank 
ADD COLUMN IF NOT EXISTS sample_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS hidden_test_cases JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS code_template TEXT,
ADD COLUMN IF NOT EXISTS function_signature TEXT,
ADD COLUMN IF NOT EXISTS constraints TEXT,
ADD COLUMN IF NOT EXISTS examples JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS company_tags TEXT[] DEFAULT '{}';

-- Migrate existing test_cases to hidden_test_cases
UPDATE question_bank 
SET hidden_test_cases = test_cases
WHERE (hidden_test_cases IS NULL OR hidden_test_cases = '[]'::jsonb)
  AND test_cases IS NOT NULL 
  AND test_cases != '[]'::jsonb;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_question_bank_tags ON question_bank USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_question_bank_company_tags ON question_bank USING GIN (company_tags);
    `);
    console.log('----------------------------------------\n');

    console.log('🌐 Go to: https://supabase.com/dashboard/project/YOUR_PROJECT/sql/new');
    console.log('📋 Copy and paste the SQL above');
    console.log('▶️  Click "Run" to execute\n');

    console.log('⏳ Waiting for you to run the SQL... (Press Ctrl+C when done)');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

addColumns();
