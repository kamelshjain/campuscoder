require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function detailedTest() {
  console.log('🔍 Detailed Gemini API Diagnostics\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('API Key:', apiKey ? `${apiKey.substring(0, 20)}...` : 'NOT FOUND');
  console.log('API Key Length:', apiKey ? apiKey.length : 0);
  console.log('');
  
  if (!apiKey) {
    console.error('❌ No API key found!');
    return;
  }
  
  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Try the simplest model
  console.log('Testing: gemini-pro\n');
  
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    console.log('✓ Model created');
    
    console.log('Sending request...');
    const result = await model.generateContent('Say hello');
    console.log('✓ Request sent');
    
    const response = await result.response;
    console.log('✓ Response received');
    
    const text = response.text();
    console.log('✓ Text extracted\n');
    
    console.log('Response:', text);
    console.log('\n✅ SUCCESS! Gemini API is working!');
    
  } catch (error) {
    console.error('\n❌ FULL ERROR DETAILS:\n');
    console.error('Error Type:', error.constructor.name);
    console.error('Error Message:', error.message);
    console.error('Error Stack:', error.stack);
    
    if (error.response) {
      console.error('\nResponse Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    }
    
    if (error.cause) {
      console.error('\nCause:', error.cause);
    }
    
    // Check common issues
    console.log('\n🔍 Troubleshooting:');
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('   ❌ API key is invalid');
      console.log('   → Get new key: https://aistudio.google.com/app/apikey');
    }
    
    if (error.message.includes('403') || error.message.includes('Forbidden')) {
      console.log('   ❌ API not enabled or key restricted');
      console.log('   → Enable API: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
    }
    
    if (error.message.includes('404')) {
      console.log('   ❌ Model not found or not available');
      console.log('   → Check available models');
    }
    
    if (error.message.includes('429') || error.message.includes('quota')) {
      console.log('   ❌ Quota exceeded');
      console.log('   → Wait or upgrade plan');
    }
    
    if (error.message.includes('ENOTFOUND') || error.message.includes('network')) {
      console.log('   ❌ Network error');
      console.log('   → Check internet connection');
    }
  }
}

detailedTest();
