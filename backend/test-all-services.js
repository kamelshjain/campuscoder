require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

async function testAllServices() {
  console.log('🔍 Testing All Platform Services\n');
  console.log('='.repeat(60));
  
  let allGood = true;
  
  // 1. Test Supabase
  console.log('\n1️⃣  SUPABASE DATABASE');
  console.log('─'.repeat(60));
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    
    const { data, error } = await supabase
      .from('question_bank')
      .select('count')
      .limit(1);
    
    if (error) throw error;
    
    console.log('✅ Supabase: WORKING');
    console.log(`   URL: ${process.env.SUPABASE_URL}`);
  } catch (error) {
    console.log('❌ Supabase: FAILED');
    console.log(`   Error: ${error.message}`);
    allGood = false;
  }
  
  // 2. Test Judge0
  console.log('\n2️⃣  JUDGE0 CODE EXECUTION');
  console.log('─'.repeat(60));
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (process.env.JUDGE0_API_KEY) {
      headers['X-RapidAPI-Key'] = process.env.JUDGE0_API_KEY;
      headers['X-RapidAPI-Host'] = 'judge0-ce.p.rapidapi.com';
    }
    
    // Simple test: compile "Hello World" in Python
    const code = Buffer.from('print("Hello")').toString('base64');
    
    const response = await axios.post(
      `${process.env.JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true`,
      {
        source_code: code,
        language_id: 71, // Python
      },
      { headers, timeout: 10000 }
    );
    
    if (response.data.status.id === 3) {
      console.log('✅ Judge0: WORKING');
      console.log(`   URL: ${process.env.JUDGE0_API_URL}`);
      console.log(`   API Key: ${process.env.JUDGE0_API_KEY ? 'Configured' : 'Not set'}`);
    } else {
      throw new Error(`Unexpected status: ${response.data.status.description}`);
    }
  } catch (error) {
    console.log('❌ Judge0: FAILED');
    console.log(`   Error: ${error.message}`);
    allGood = false;
  }
  
  // 3. Test Hugging Face (AI Hints)
  console.log('\n3️⃣  HUGGING FACE AI HINTS');
  console.log('─'.repeat(60));
  try {
    const response = await axios.post(
      process.env.AI_SERVICE_URL,
      {
        inputs: 'Test',
        parameters: { max_new_tokens: 10 }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.AI_SERVICE_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );
    
    console.log('✅ Hugging Face: WORKING');
    console.log(`   Model: Mistral-7B`);
  } catch (error) {
    if (error.response?.status === 503) {
      console.log('⚠️  Hugging Face: Model Loading (Normal)');
      console.log('   Status: Will work after model loads');
    } else {
      console.log('❌ Hugging Face: FAILED');
      console.log(`   Error: ${error.message}`);
      allGood = false;
    }
  }
  
  // 4. Test Gemini
  console.log('\n4️⃣  GEMINI AI (OPTIONAL)');
  console.log('─'.repeat(60));
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
    
    const result = await model.generateContent('Say hi');
    const response = await result.response;
    await response.text();
    
    console.log('✅ Gemini: WORKING');
  } catch (error) {
    console.log('⚠️  Gemini: NOT WORKING (Optional)');
    console.log(`   Error: ${error.message.substring(0, 60)}...`);
    console.log('   Note: Platform works without Gemini');
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 SUMMARY\n');
  
  if (allGood) {
    console.log('✅ All critical services are working!');
    console.log('🚀 Your platform is ready to use!\n');
  } else {
    console.log('⚠️  Some services need attention.');
    console.log('   Check the errors above and fix them.\n');
  }
  
  console.log('Critical Services:');
  console.log('  • Supabase (Database)');
  console.log('  • Judge0 (Code Execution)');
  console.log('  • Hugging Face (AI Hints)');
  console.log('\nOptional Services:');
  console.log('  • Gemini (AI Question Generation)');
  console.log('');
}

testAllServices();
