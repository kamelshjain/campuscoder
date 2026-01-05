require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testWithDifferentVersions() {
  console.log('🧪 Testing Gemini with Different API Versions\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No API key found!');
    return;
  }
  
  console.log('API Key:', `${apiKey.substring(0, 20)}...`);
  console.log('');
  
  // Models to try (newer naming convention)
  const modelsToTry = [
    'gemini-1.5-flash-latest',
    'gemini-1.5-pro-latest',
    'gemini-1.0-pro-latest',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-1.0-pro',
    'gemini-pro',
  ];
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`\n🔍 Trying: ${modelName}`);
      
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      const result = await model.generateContent('Say "Hello from Gemini!"');
      const response = await result.response;
      const text = response.text();
      
      console.log(`✅ SUCCESS with ${modelName}!`);
      console.log(`Response: ${text.substring(0, 100)}...`);
      console.log('\n🎉 Gemini API is working!');
      console.log(`\n📝 Use this model name in your code: "${modelName}"`);
      return;
      
    } catch (error) {
      const errorMsg = error.message.substring(0, 100);
      console.log(`   ❌ Failed: ${errorMsg}...`);
      
      if (error.message.includes('403')) {
        console.log('\n⚠️  API not enabled! Enable it here:');
        console.log('   https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
        return;
      }
    }
  }
  
  console.log('\n❌ None of the models worked.');
  console.log('\n💡 Possible issues:');
  console.log('   1. Generative Language API not enabled');
  console.log('   2. API key restrictions (IP/referrer)');
  console.log('   3. Billing not set up');
  console.log('\n🔗 Check your API settings:');
  console.log('   https://console.cloud.google.com/apis/credentials');
}

testWithDifferentVersions();
