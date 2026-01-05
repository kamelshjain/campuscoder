require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  console.log('📋 Listing Available Gemini Models\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No API key found!');
    return;
  }
  
  console.log('API Key:', `${apiKey.substring(0, 20)}...`);
  console.log('');
  
  const genAI = new GoogleGenerativeAI(apiKey);
  
  try {
    // Try to list models
    console.log('Fetching available models...\n');
    
    const models = await genAI.listModels();
    
    console.log('✅ Available Models:\n');
    console.log('─'.repeat(60));
    
    for (const model of models) {
      console.log(`\n📦 ${model.name}`);
      console.log(`   Display Name: ${model.displayName}`);
      console.log(`   Description: ${model.description || 'N/A'}`);
      console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
    }
    
    console.log('\n' + '─'.repeat(60));
    console.log(`\nTotal Models: ${models.length}`);
    
    // Find the best model for text generation
    const textModels = models.filter(m => 
      m.supportedGenerationMethods?.includes('generateContent')
    );
    
    if (textModels.length > 0) {
      console.log('\n✅ Recommended model for text generation:');
      console.log(`   ${textModels[0].name}`);
    }
    
  } catch (error) {
    console.error('❌ Error listing models:');
    console.error('   Message:', error.message);
    
    if (error.message.includes('403')) {
      console.log('\n💡 The Generative Language API is not enabled.');
      console.log('   Enable it here: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
    }
  }
}

listModels();
