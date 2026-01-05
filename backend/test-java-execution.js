require('dotenv').config();
const axios = require('axios');

async function testJavaExecution() {
  console.log('🧪 Testing Java Code Execution\n');
  
  const code = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}`;

  try {
    console.log('Sending Java code to Judge0...');
    console.log('(Java compilation can take 10-20 seconds)\n');
    
    const response = await axios.post(
      'http://localhost:4000/api/execute',
      {
        code: code,
        language: 'java',
        stdin: ''
      },
      {
        timeout: 30000 // 30 second timeout for Java
      }
    );

    console.log('✅ Java execution successful!');
    console.log('Output:', response.data.stdout);
    console.log('Status:', response.data.status);
    console.log('Time:', response.data.time);
    
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      console.log('❌ Timeout: Java compilation took too long');
      console.log('   This might be normal for Judge0 free tier');
    } else if (error.response) {
      console.log('❌ Error:', error.response.data);
    } else {
      console.log('❌ Error:', error.message);
    }
  }
}

testJavaExecution();
