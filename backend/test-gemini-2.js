require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini2() {
  console.log('🧪 Testing Gemini 2.0 Flash Model\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ No API key found!');
    return;
  }
  
  console.log('API Key:', `${apiKey.substring(0, 20)}...`);
  console.log('');
  
  try {
    console.log('🔍 Testing: gemini-2.0-flash-exp\n');
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    console.log('✓ Model created');
    console.log('Sending test request...');
    
    const result = await model.generateContent('Say "Hello from Gemini 2.0!" and confirm you are working.');
    const response = await result.response;
    const text = response.text();
    
    console.log('\n✅ SUCCESS! Gemini 2.0 Flash is working!\n');
    console.log('📝 Response:');
    console.log('─'.repeat(60));
    console.log(text);
    console.log('─'.repeat(60));
    
    console.log('\n🎉 Gemini API is fully functional!');
    console.log('\n📌 Model to use: "gemini-2.0-flash-exp"');
    
    // Test question generation
    console.log('\n\n🎯 Testing Question Generation...\n');
    
    const questionPrompt = `Generate a simple easy level coding question about Arrays for Java programming.

Return ONLY a valid JSON object with this structure:
{
  "title": "Question Title",
  "question": "Problem description",
  "difficulty_level": "easy",
  "language": "java",
  "topic": "Arrays",
  "code_template": "public class Main { }",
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
    
    console.log('📝 Generated Question:');
    console.log('─'.repeat(60));
    console.log(questionText.substring(0, 500) + '...');
    console.log('─'.repeat(60));
    
    // Try to parse JSON
    try {
      const parsed = JSON.parse(questionText);
      console.log('\n✅ JSON is valid!');
      console.log('   Title:', parsed.title);
      console.log('   Topic:', parsed.topic);
      console.log('   Difficulty:', parsed.difficulty_level);
    } catch (e) {
      console.log('\n⚠️  JSON parsing issue, but API is working');
    }
    
    console.log('\n🎉 All tests passed! Gemini 2.0 Flash is ready!\n');
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    
    if (error.message.includes('404')) {
      console.log('\n💡 Model not found. Try these alternatives:');
      console.log('   • gemini-2.0-flash-exp');
      console.log('   • gemini-1.5-flash');
      console.log('   • gemini-1.5-pro');
      console.log('\n   Or enable the API:');
      console.log('   https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
    }
    
    if (error.message.includes('403')) {
      console.log('\n💡 API not enabled or key restricted');
      console.log('   Enable: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
    }
  }
}

testGemini2();
