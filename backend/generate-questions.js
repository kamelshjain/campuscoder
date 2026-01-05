require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function generateQuestions() {
  try {
    console.log('🚀 Starting AI Question Generation...\n');
    
    // Get first college ID
    const { data: colleges, error: collegeError } = await supabase
      .from('colleges')
      .select('id, name')
      .limit(1);
    
    if (collegeError || !colleges || colleges.length === 0) {
      console.error('❌ No colleges found. Please create a college first.');
      console.log('\nSteps:');
      console.log('1. Login as admin');
      console.log('2. Go to Admin Panel → Colleges');
      console.log('3. Create a college');
      return;
    }
    
    const college = colleges[0];
    console.log(`📚 Generating questions for: ${college.name}`);
    console.log(`🆔 College ID: ${college.id}\n`);
    
    // Check existing questions
    const { count } = await supabase
      .from('question_bank')
      .select('*', { count: 'exact', head: true })
      .eq('college_id', college.id);
    
    console.log(`📊 Current questions: ${count || 0}`);
    
    if ((count || 0) >= 50) {
      console.log('✅ Already have 50+ questions. Skipping generation.');
      return;
    }
    
    console.log(`🤖 Generating ${50 - (count || 0)} new questions using Gemini AI...\n`);
    
    // Import and use the generator
    const { questionBankGenerator } = require('./dist/services/questionBankGenerator');
    
    const questions = await questionBankGenerator.generateQuestions(50 - (count || 0), college.id);
    console.log(`✓ Generated ${questions.length} questions`);
    
    const result = await questionBankGenerator.saveQuestionsToDatabase(questions, college.id);
    console.log(`✓ Saved: ${result.success} success, ${result.failed} failed\n`);
    
    // Verify
    const { count: newCount } = await supabase
      .from('question_bank')
      .select('*', { count: 'exact', head: true })
      .eq('college_id', college.id);
    
    console.log(`📊 Total questions now: ${newCount || 0}`);
    console.log('\n✅ Question generation complete!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure backend is built: npm run build');
    console.log('2. Check GEMINI_API_KEY in .env');
    console.log('3. Verify database connection');
  }
}

generateQuestions();
