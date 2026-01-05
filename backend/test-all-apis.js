require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const API_URL = 'http://localhost:4000';

// Test results storage
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, status, details = '') {
  const symbol = status === 'PASS' ? '✅' : '❌';
  console.log(`${symbol} ${name}: ${status}`);
  if (details) console.log(`   ${details}`);
  
  results.tests.push({ name, status, details });
  if (status === 'PASS') results.passed++;
  else results.failed++;
}

async function testAPI(name, url, options = {}) {
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (response.ok) {
      logTest(name, 'PASS', `Status: ${response.status}`);
      return { success: true, data, status: response.status };
    } else {
      logTest(name, 'FAIL', `Status: ${response.status}, Error: ${data.error || 'Unknown'}`);
      return { success: false, data, status: response.status };
    }
  } catch (error) {
    logTest(name, 'FAIL', `Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function runAllTests() {
  console.log('🧪 CAMPUS CODER - COMPREHENSIVE API TEST\n');
  console.log('=' .repeat(60));
  console.log('Testing all API endpoints...\n');
  
  // Test 1: Health Check
  console.log('\n📡 PUBLIC ENDPOINTS\n');
  await testAPI('Health Check', `${API_URL}/health`);
  
  // Test 2: Auth endpoints (no token needed)
  console.log('\n🔐 AUTHENTICATION ENDPOINTS (No Auth Required)\n');
  
  // These should return 400/401 without proper data, but endpoint should exist
  const authTests = [
    { name: 'Login Endpoint', url: `${API_URL}/api/auth/login`, method: 'POST' },
    { name: 'Register Endpoint', url: `${API_URL}/api/auth/register`, method: 'POST' }
  ];
  
  for (const test of authTests) {
    await testAPI(test.name, test.url, { method: test.method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  }
  
  // Get a test user token for authenticated endpoints
  console.log('\n🔑 GETTING TEST USER TOKEN\n');
  
  const { data: users } = await supabase
    .from('users')
    .select('id, email, role')
    .eq('role', 'student')
    .limit(1);
  
  let testToken = null;
  let testUserId = null;
  
  if (users && users.length > 0) {
    testUserId = users[0].id;
    console.log(`✓ Found test user: ${users[0].email} (${users[0].role})`);
    
    // Create a test token (this is a workaround for testing)
    // In real scenario, you'd login through the API
    const { data: { session }, error } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email: users[0].email
    });
    
    if (session) {
      testToken = session.access_token;
      console.log('✓ Generated test token\n');
    } else {
      console.log('⚠️  Could not generate token, some tests will be skipped\n');
    }
  } else {
    console.log('⚠️  No test users found, authenticated tests will be skipped\n');
  }
  
  // Test 3: Protected endpoints (require auth)
  console.log('\n🔒 PROTECTED ENDPOINTS (Require Authentication)\n');
  
  const protectedTests = [
    { name: 'Get Colleges', url: `${API_URL}/api/colleges`, method: 'GET' },
    { name: 'Get Questions', url: `${API_URL}/api/questions`, method: 'GET' },
    { name: 'Get Test History', url: `${API_URL}/api/tests/history`, method: 'GET' },
    { name: 'Get Ongoing Tests', url: `${API_URL}/api/tests/ongoing`, method: 'GET' },
    { name: 'Get Active Test', url: `${API_URL}/api/tests/active`, method: 'GET' }
  ];
  
  if (testToken) {
    for (const test of protectedTests) {
      await testAPI(
        test.name,
        test.url,
        {
          method: test.method,
          headers: {
            'Authorization': `Bearer ${testToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
    }
  } else {
    console.log('⚠️  Skipping protected endpoint tests (no token available)\n');
  }
  
  // Test 4: Database connectivity
  console.log('\n💾 DATABASE TESTS\n');
  
  const { count: questionCount, error: qError } = await supabase
    .from('question_bank')
    .select('*', { count: 'exact', head: true });
  
  if (!qError) {
    logTest('Question Bank Query', 'PASS', `${questionCount} questions found`);
  } else {
    logTest('Question Bank Query', 'FAIL', qError.message);
  }
  
  const { count: testCount, error: tError } = await supabase
    .from('timed_tests')
    .select('*', { count: 'exact', head: true });
  
  if (!tError) {
    logTest('Timed Tests Query', 'PASS', `${testCount} tests found`);
  } else {
    logTest('Timed Tests Query', 'FAIL', tError.message);
  }
  
  const { count: collegeCount, error: cError } = await supabase
    .from('colleges')
    .select('*', { count: 'exact', head: true });
  
  if (!cError) {
    logTest('Colleges Query', 'PASS', `${collegeCount} colleges found`);
  } else {
    logTest('Colleges Query', 'FAIL', cError.message);
  }
  
  const { count: userCount, error: uError } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true });
  
  if (!uError) {
    logTest('Users Query', 'PASS', `${userCount} users found`);
  } else {
    logTest('Users Query', 'FAIL', uError.message);
  }
  
  // Test 5: Environment variables
  console.log('\n⚙️  ENVIRONMENT CONFIGURATION\n');
  
  const envVars = [
    { name: 'PORT', value: process.env.PORT },
    { name: 'SUPABASE_URL', value: process.env.SUPABASE_URL },
    { name: 'SUPABASE_SERVICE_KEY', value: process.env.SUPABASE_SERVICE_KEY ? '✓ Set' : '✗ Missing' },
    { name: 'JUDGE0_API_URL', value: process.env.JUDGE0_API_URL },
    { name: 'JUDGE0_API_KEY', value: process.env.JUDGE0_API_KEY ? '✓ Set' : '✗ Missing' },
    { name: 'AI_SERVICE_URL', value: process.env.AI_SERVICE_URL },
    { name: 'AI_SERVICE_KEY', value: process.env.AI_SERVICE_KEY ? '✓ Set' : '✗ Missing' },
    { name: 'GEMINI_API_KEY', value: process.env.GEMINI_API_KEY ? '✓ Set' : '✗ Missing' }
  ];
  
  envVars.forEach(env => {
    const status = env.value ? 'PASS' : 'FAIL';
    logTest(`ENV: ${env.name}`, status, env.value || 'Not set');
  });
  
  // Final Report
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 FINAL TEST REPORT\n');
  console.log(`Total Tests: ${results.passed + results.failed}`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`Success Rate: ${Math.round((results.passed / (results.passed + results.failed)) * 100)}%\n`);
  
  // Categorize results
  const critical = results.tests.filter(t => 
    t.name.includes('Health') || 
    t.name.includes('Database') || 
    t.name.includes('Question Bank')
  );
  
  const criticalPassed = critical.filter(t => t.status === 'PASS').length;
  
  console.log('🎯 CRITICAL SYSTEMS:');
  console.log(`   ${criticalPassed}/${critical.length} critical tests passed\n`);
  
  if (criticalPassed === critical.length) {
    console.log('✅ ALL CRITICAL SYSTEMS OPERATIONAL\n');
    console.log('🚀 Platform is READY FOR USE!\n');
  } else {
    console.log('⚠️  Some critical systems need attention\n');
  }
  
  // Recommendations
  console.log('💡 RECOMMENDATIONS:\n');
  
  if (results.failed === 0) {
    console.log('   ✓ All tests passed! System is fully functional.');
  } else {
    console.log('   • Review failed tests above');
    console.log('   • Check environment variables');
    console.log('   • Verify database connections');
    console.log('   • Ensure backend server is running');
  }
  
  console.log('\n' + '='.repeat(60));
}

runAllTests().catch(console.error);
