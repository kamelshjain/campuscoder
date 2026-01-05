require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkTopics() {
  console.log('🔍 Checking topics table...\n');
  
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .order('display_order');
  
  if (error) {
    console.log('❌ ERROR:', error.message);
    console.log('\n💡 The topics table might not exist.');
    console.log('   Run the practice mode migration:');
    console.log('   node backend/run-practice-migration.js');
  } else {
    console.log(`✅ Found ${data.length} topics:\n`);
    data.forEach(topic => {
      console.log(`${topic.icon} ${topic.name}`);
      console.log(`   ${topic.description}`);
      console.log('');
    });
  }
}

checkTopics();
