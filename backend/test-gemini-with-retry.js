require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testWithRetry() {
  console.log('🧪 Testing Gemini 2.0 Flash (with retry)\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No API key found!');
    return;
  }
  
  console.log('API Key:', `${apiKey.substring(0, 20)}...`);
  console.log('');
  
  const modelsToTry = [
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
  ];
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`🔍 Testing: ${modelName}`);
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      const result = await model.generateContent('Say hello in 5 words');
      const response = await result.response;
      const text = response.text();
      
      console.log(`\n✅ SUCCESS with ${modelName}!\n`);
      console.log('Response:', text);
      console.log('\n🎉 Gemini API is working!');
      console.log(`\n📌 Use this model: "${modelName}"`);
      return;
      
    } catch (error) {
      if (error.message.includes('429')) {
        console.log('   ⏳ Rate limit hit, waiting 15 seconds...\n');
        await sleep(15000);
        
        // Retry once
        try {
          const genAI = new GoogleGenerativeAI(apiKey);
          const model = genAI.getGenerativeModel({ model: modelName });
          
          const result = await model.generateContent('Say hello in 5 words');
          const response = await result.response;
          const text = response.text();
          
          console.log(`\n✅ SUCCESS with ${modelName} (after retry)!\n`);
          console.log('Response:', text);
          console.log('\n🎉 Gemini API is working!');
          console.log(`\n📌 Use this model: "${modelName}"`);
          return;
          
        } catch (retryError) {
          console.log(`   ❌ Still rate limited: ${retryError.message.substring(0, 80)}...\n`);
        }
      } else if (error.message.includes('404')) {
        console.log(`   ❌ Model not found\n`);
      } else {
        console.log(`   ❌ Error: ${error.message.substring(0, 80)}...\n`);
      }
    }
  }
  
  console.log('❌ All models failed or rate limited.');
  console.log('\n💡 If you see rate limit errors:');
  console.log('   • Wait a few minutes and try again');
  console.log('   • The API is working, just temporarily limited');
  console.log('   • Free tier has limits: 15 requests/minute');
}

testWithRetry();
