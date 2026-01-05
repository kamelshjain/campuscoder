require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function removeDuplicates() {
  console.log('🔍 Finding duplicate questions...\n');
  
  // Get all questions
  const { data: questions, error } = await supabase
    .from('question_bank')
    .select('*')
    .order('created_at', { ascending: true });
  
  if (error) {
    console.log('❌ ERROR:', error.message);
    return;
  }
  
  console.log(`Found ${questions.length} total questions\n`);
  
  // Find duplicates based on title
  const titleMap = new Map();
  const duplicates = [];
  
  for (const question of questions) {
    const normalizedTitle = question.title.toLowerCase().trim();
    
    if (titleMap.has(normalizedTitle)) {
      // This is a duplicate
      duplicates.push({
        id: question.id,
        title: question.title,
        originalId: titleMap.get(normalizedTitle).id,
        originalTitle: titleMap.get(normalizedTitle).title
      });
    } else {
      titleMap.set(normalizedTitle, question);
    }
  }
  
  if (duplicates.length === 0) {
    console.log('✅ No duplicates found!');
    return;
  }
  
  console.log(`⚠️  Found ${duplicates.length} duplicate questions:\n`);
  
  duplicates.forEach((dup, index) => {
    console.log(`${index + 1}. "${dup.title}"`);
    console.log(`   Duplicate ID: ${dup.id}`);
    console.log(`   Original ID: ${dup.originalId}\n`);
  });
  
  // Ask for confirmation (in production, you'd want user input)
  console.log('🗑️  Removing duplicates...\n');
  
  const idsToDelete = duplicates.map(d => d.id);
  
  // Delete in batches
  const batchSize = 50;
  let deletedCount = 0;
  
  for (let i = 0; i < idsToDelete.length; i += batchSize) {
    const batch = idsToDelete.slice(i, i + batchSize);
    
    const { error: deleteError } = await supabase
      .from('question_bank')
      .delete()
      .in('id', batch);
    
    if (deleteError) {
      console.log(`❌ ERROR deleting batch ${i / batchSize + 1}:`, deleteError.message);
    } else {
      deletedCount += batch.length;
      console.log(`✅ Deleted batch ${i / batchSize + 1} (${batch.length} questions)`);
    }
  }
  
  console.log(`\n✅ Successfully removed ${deletedCount} duplicate questions!`);
  console.log(`📊 Remaining questions: ${questions.length - deletedCount}`);
}

removeDuplicates();
