const FormData = require('form-data');
const fs = require('fs');
const fetch = require('node-fetch');

async function testUpload() {
  console.log('Testing question upload...\n');
  
  // First, get a token by logging in
  console.log('1. Logging in...');
  const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'kushpalakjain@gmail.com',
      password: 'your-password-here' // Replace with actual password
    })
  });
  
  if (!loginResponse.ok) {
    console.error('❌ Login failed');
    const error = await loginResponse.json();
    console.error(error);
    return;
  }
  
  const { access_token } = await loginResponse.json();
  console.log('✅ Login successful\n');
  
  // Check if test file exists
  const testFile = 'java_top50_questions.xlsx';
  if (!fs.existsSync(testFile)) {
    console.error(`❌ Test file not found: ${testFile}`);
    console.log('Please create a test Excel file or update the filename');
    return;
  }
  
  console.log('2. Uploading questions...');
  const formData = new FormData();
  formData.append('file', fs.createReadStream(testFile));
  
  const uploadResponse = await fetch('http://localhost:4000/api/questions/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${access_token}`,
      ...formData.getHeaders()
    },
    body: formData
  });
  
  const result = await uploadResponse.json();
  
  if (!uploadResponse.ok) {
    console.error('❌ Upload failed');
    console.error('Status:', uploadResponse.status);
    console.error('Response:', result);
    return;
  }
  
  console.log('✅ Upload successful!');
  console.log('Questions created:', result.questions_created);
  console.log('\nFirst question:', result.questions[0]);
}

testUpload().catch(console.error);
