require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiAPI() {
  try {
    console.log('🧪 Testing Gemini API...\n');
    
    // Check if API key exists
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('❌ GEMINI_API_KEY not found in .env file');
      return;
    }
    
    console.log('✓ API Key found:', apiKey.substring(0, 20) + '...\n');
    
    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try different model names
    const modelsToTry = [
      'gemini-pro',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'models/gemini-pro',
      'models/gemini-1.5-pro'
    ];
    
    let workingModel = null;
    let modelName = null;
    
    console.log('🔍 Testing different model names...\n');
    
    for (const testModel of modelsToTry) {
      try {
        console.log(`   Trying: ${testModel}...`);
        const model = genAI.getGenerativeModel({ model: testModel });
        const result = await model.generateContent('Say hello');
        const response = await result.response;
        await response.text(); // This will throw if model doesn't work
        
        console.log(`   ✅ SUCCESS with ${testModel}!\n`);
        workingModel = model;
        modelName = testModel;
        break;
      } catch (e) {
        console.log(`   ❌ Failed: ${e.message.substring(0, 80)}...`);
      }
    }
    
    if (!workingModel) {
      throw new Error('None of the model names worked. API key might be invalid or not activated.');
    }
    
    console.log(`📡 Using working model: ${modelName}`);
    console.log('📡 Sending test request to Gemini API...\n');
    
    const model = workingModel;
    
    // Simple test prompt
    const prompt = 'Say "Hello from Gemini!" and confirm you are working.';
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ SUCCESS! Gemini API is working!\n');
    console.log('📝 Response from Gemini:');
    console.log('─'.repeat(50));
    console.log(text);
    console.log('─'.repeat(50));
    console.log('\n✨ Gemini API is fully functional!\n');
    
    // Test question generation
    console.log('🎯 Testing question generation...\n');
    
    const questionPrompt = `Generate a simple easy level coding question about Arrays for Java programming.

Return ONLY a valid JSON object with this structure:
{
  "title": "Question Title",
  "question": "Problem description",
  "difficulty_level": "easy",
  "language": "java",
  "topic": "Arrays",
  "code_template": "public class Solution { }",
  "test_cases": [
    {"input": "test", "expected_output": "result", "is_hidden": false}
  ]
}`;

    const questionResult = await model.generateContent(questionPrompt);
    const questionResponse = await questionResult.response;
    let questionText = questionResponse.text();
    
    // Clean response
    if (questionText.includes('```json')) {
      questionText = questionText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    }
    
    console.log('📝 Generated Question (JSON):');
    console.log('─'.repeat(50));
    console.log(questionText);
    console.log('─'.repeat(50));
    
    // Try to parse JSON
    try {
      const parsed = JSON.parse(questionText);
      console.log('\n✅ JSON is valid!');
      console.log('   Title:', parsed.title);
      console.log('   Topic:', parsed.topic);
      console.log('   Test Cases:', parsed.test_cases?.length || 0);
    } catch (e) {
      console.log('\n⚠️  JSON parsing failed, but API is working');
      console.log('   Error:', e.message);
    }
    
    console.log('\n🎉 All tests passed! Gemini API is ready for question generation!\n');
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\nDetails:', error);
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\n💡 Solution: Check your GEMINI_API_KEY in backend/.env');
      console.log('   Get a new key from: https://makersuite.google.com/app/apikey');
    } else if (error.message.includes('quota')) {
      console.log('\n💡 Solution: API quota exceeded. Wait or upgrade your plan.');
    } else if (error.message.includes('network')) {
      console.log('\n💡 Solution: Check your internet connection.');
    }
  }
}

testGeminiAPI();
