require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Mapping of tags/keywords to topics
const topicMappings = {
  'Arrays': ['array', 'arrays', 'list', 'matrix'],
  'Strings': ['string', 'strings', 'text', 'character', 'substring'],
  'Linked Lists': ['linked list', 'linkedlist', 'node', 'pointer'],
  'Trees': ['tree', 'binary tree', 'bst', 'binary search tree'],
  'Graphs': ['graph', 'dfs', 'bfs', 'dijkstra', 'shortest path'],
  'Dynamic Programming': ['dp', 'dynamic programming', 'memoization', 'optimization'],
  'Recursion': ['recursion', 'recursive', 'backtrack'],
  'Sorting': ['sort', 'sorting', 'quicksort', 'mergesort', 'bubblesort'],
  'Searching': ['search', 'binary search', 'linear search', 'find'],
  'Hash Tables': ['hash', 'hashmap', 'hashtable', 'dictionary', 'map'],
  'Stack & Queue': ['stack', 'queue', 'deque', 'priority queue'],
  'Math': ['math', 'number', 'prime', 'factorial', 'fibonacci', 'gcd'],
  'Greedy': ['greedy', 'interval', 'scheduling'],
  'Backtracking': ['backtracking', 'permutation', 'combination', 'subset'],
  'Bit Manipulation': ['bit', 'bitwise', 'xor', 'binary']
};

async function mapQuestionsToTopics() {
  console.log('🔄 Mapping questions to topics...\n');
  
  // Get all topics
  const { data: topics, error: topicsError } = await supabase
    .from('topics')
    .select('*');
  
  if (topicsError) {
    console.log('❌ ERROR fetching topics:', topicsError.message);
    return;
  }
  
  // Get all questions
  const { data: questions, error: questionsError } = await supabase
    .from('question_bank')
    .select('id, title, question');
  
  if (questionsError) {
    console.log('❌ ERROR fetching questions:', questionsError.message);
    return;
  }
  
  console.log(`Found ${questions.length} questions to map\n`);
  
  let totalMappings = 0;
  const mappingsToInsert = [];
  
  for (const question of questions) {
    const questionText = `${question.title} ${question.question || ''}`.toLowerCase();
    
    for (const topic of topics) {
      const keywords = topicMappings[topic.name] || [];
      
      // Check if any keyword matches
      const matches = keywords.some(keyword => questionText.includes(keyword.toLowerCase()));
      
      if (matches) {
        mappingsToInsert.push({
          question_id: question.id,
          topic_id: topic.id
        });
        totalMappings++;
      }
    }
  }
  
  if (mappingsToInsert.length === 0) {
    console.log('⚠️  No mappings found. Questions might not have relevant tags.');
    return;
  }
  
  console.log(`📝 Inserting ${mappingsToInsert.length} mappings...\n`);
  
  // Insert mappings in batches
  const batchSize = 100;
  for (let i = 0; i < mappingsToInsert.length; i += batchSize) {
    const batch = mappingsToInsert.slice(i, i + batchSize);
    const { error } = await supabase
      .from('question_topics')
      .upsert(batch, { onConflict: 'question_id,topic_id' });
    
    if (error) {
      console.log(`❌ ERROR inserting batch ${i / batchSize + 1}:`, error.message);
    } else {
      console.log(`✅ Inserted batch ${i / batchSize + 1} (${batch.length} mappings)`);
    }
  }
  
  // Show results
  console.log('\n📊 Results by topic:\n');
  
  for (const topic of topics) {
    const { count } = await supabase
      .from('question_topics')
      .select('*', { count: 'exact', head: true })
      .eq('topic_id', topic.id);
    
    if (count > 0) {
      console.log(`✅ ${topic.icon} ${topic.name}: ${count} questions`);
    }
  }
  
  console.log(`\n✅ Successfully mapped ${totalMappings} question-topic relationships!`);
}

mapQuestionsToTopics();
