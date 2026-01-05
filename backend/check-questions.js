// Check if questions exist in the database
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkQuestions() {
  try {
    console.log('🔍 Checking for questions in database...\n');

    // Check total questions
    const { data: allQuestions, error: allError, count: totalCount } = await supabase
      .from('question_bank')
      .select('*', { count: 'exact', head: true });

    if (allError) {
      console.error('❌ Error querying database:', allError.message);
      process.exit(1);
    }

    console.log(`📊 Total Questions: ${totalCount || 0}`);

    if (!totalCount || totalCount === 0) {
      console.log('\n❌ NO QUESTIONS FOUND IN DATABASE!');
      console.log('\n📝 You need to add questions. Run this SQL in Supabase SQL Editor:');
      console.log('   File: add-sample-questions.sql');
      console.log('\n   OR');
      console.log('\n   Go to /instructor/question-bank and add questions manually');
      process.exit(0);
    }

    // Check by difficulty
    const { data: questions, error } = await supabase
      .from('question_bank')
      .select('id, title, difficulty_level, language, college_id');

    if (error) {
      console.error('❌ Error fetching questions:', error.message);
      process.exit(1);
    }

    // Group by difficulty
    const byDifficulty = {
      easy: [],
      medium: [],
      hard: []
    };

    questions.forEach(q => {
      const diff = q.difficulty_level?.toLowerCase() || 'unknown';
      if (byDifficulty[diff]) {
        byDifficulty[diff].push(q);
      }
    });

    console.log('\n📈 Questions by Difficulty:');
    console.log(`   Easy:   ${byDifficulty.easy.length} questions`);
    console.log(`   Medium: ${byDifficulty.medium.length} questions`);
    console.log(`   Hard:   ${byDifficulty.hard.length} questions`);

    // Show sample questions
    console.log('\n📝 Sample Questions:');
    questions.slice(0, 5).forEach((q, i) => {
      console.log(`   ${i + 1}. [${q.difficulty_level}] ${q.title} (${q.language})`);
    });

    // Check colleges
    const { data: colleges, error: collegeError } = await supabase
      .from('colleges')
      .select('id, name');

    if (!collegeError && colleges) {
      console.log('\n🏫 Colleges:');
      colleges.forEach((c, i) => {
        const collegeQuestions = questions.filter(q => q.college_id === c.id);
        console.log(`   ${i + 1}. ${c.name} - ${collegeQuestions.length} questions`);
      });
    }

    // Check if questions have college_id
    const questionsWithoutCollege = questions.filter(q => !q.college_id);
    if (questionsWithoutCollege.length > 0) {
      console.log(`\n⚠️  ${questionsWithoutCollege.length} questions without college_id (will work with modified selector)`);
    }

    console.log('\n✅ Questions found! Tests should work now.');
    console.log('\n💡 Next steps:');
    console.log('   1. Refresh your browser (Ctrl+Shift+R)');
    console.log('   2. Go to dashboard');
    console.log('   3. Click "Take Test"');
    console.log('   4. Select difficulty and start!');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

checkQuestions();
