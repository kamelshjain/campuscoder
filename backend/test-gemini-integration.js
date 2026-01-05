require('dotenv').config();

console.log('🔍 Checking Gemini Integration\n');
console.log('='.repeat(60));

// Check environment
const geminiKey = process.env.GEMINI_API_KEY;
console.log('\n1️⃣  Environment Configuration');
console.log('─'.repeat(60));
console.log(`GEMINI_API_KEY: ${geminiKey ? '✅ Configured' : '❌ Missing'}`);
if (geminiKey) {
  console.log(`   Key: ${geminiKey.substring(0, 20)}...`);
}

// Check service files
const fs = require('fs');
const path = require('path');

console.log('\n2️⃣  Service Files');
console.log('─'.repeat(60));

const services = [
  {
    name: 'Question Generator',
    file: 'src/services/questionBankGenerator.ts',
    searchFor: 'gemini-2.0-flash-exp'
  },
  {
    name: 'Code Analysis',
    file: 'src/services/aiAnalysisService.ts',
    searchFor: 'gemini-2.0-flash-exp'
  },
  {
    name: 'AI Hints',
    file: 'src/services/hintService.ts',
    searchFor: 'gemini-2.0-flash-exp'
  }
];

let allConfigured = true;

for (const service of services) {
  const filePath = path.join(__dirname, service.file);
  
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    const hasModel = content.includes(service.searchFor);
    
    console.log(`${service.name}: ${hasModel ? '✅' : '❌'} ${hasModel ? 'Using Gemini 2.0' : 'Not configured'}`);
    
    if (!hasModel) allConfigured = false;
  } else {
    console.log(`${service.name}: ❌ File not found`);
    allConfigured = false;
  }
}

// Summary
console.log('\n' + '='.repeat(60));
console.log('\n📊 Integration Status\n');

if (geminiKey && allConfigured) {
  console.log('✅ All AI services configured with Gemini 2.0 Flash!');
  console.log('\n🎯 Features Ready:');
  console.log('   • Question Generation');
  console.log('   • Code Analysis');
  console.log('   • AI Hints');
  console.log('\n⏳ Note: May be rate limited temporarily');
  console.log('   Wait 1-60 minutes for quota to reset');
} else {
  console.log('⚠️  Configuration incomplete:');
  if (!geminiKey) console.log('   • GEMINI_API_KEY not set');
  if (!allConfigured) console.log('   • Some services not configured');
}

console.log('\n🔗 Test API: node test-gemini-2.js');
console.log('');
