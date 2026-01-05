require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function listQuestions() {
  const { data: questions } = await supabase
    .from('question_bank')
    .select('title, difficulty_level')
    .order('difficulty_level', { ascending: true });
  
  console.log('\n📋 All Questions:\n');
  questions.forEach((q, i) => {
    console.log(`${(i+1).toString().padStart(2)}. [${q.difficulty_level.toUpperCase().padEnd(6)}] ${q.title}`);
  });
  console.log(`\nTotal: ${questions.length} questions\n`);
}

listQuestions();
