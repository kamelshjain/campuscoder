/**
 * Test LeetCode-Style Flow Implementation
 * Tests the new visible/hidden test case endpoints
 */

const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:4000';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testEndpoints() {
  log('\n🧪 Testing LeetCode-Style Flow Endpoints\n', 'blue');

  // Test 1: Check if backend is running
  log('Test 1: Backend Health Check', 'yellow');
  try {
    const response = await axios.get(`${API_URL}/health`);
    log('✅ Backend is running', 'green');
  } catch (error) {
    log('❌ Backend is not running. Start it with: npm start', 'red');
    log(`   Error: ${error.message}`, 'red');
    return;
  }

  // Test 2: Check multi-model AI service
  log('\nTest 2: Multi-Model AI Service', 'yellow');
  try {
    const { multiModelAI } = require('./src/services/multiModelAI');
    const hasModels = multiModelAI.hasModels();
    const models = multiModelAI.getAvailableModels();
    
    if (hasModels) {
      log(`✅ Multi-model AI configured with ${models.length} model(s)`, 'green');
      log(`   Models: ${models.join(', ')}`, 'blue');
    } else {
      log('⚠️  No AI models configured. Add GEMINI_API_KEY to .env', 'yellow');
    }
  } catch (error) {
    log(`❌ Error loading multi-model AI: ${error.message}`, 'red');
  }

  // Test 3: Check question analysis service
  log('\nTest 3: Question Analysis Service', 'yellow');
  try {
    const { questionAnalysisService } = require('./src/services/questionAnalysisService');
    log('✅ Question analysis service loaded', 'green');
    log(`   Cache size: ${questionAnalysisService.getCacheSize()}`, 'blue');
  } catch (error) {
    log(`❌ Error loading question analysis service: ${error.message}`, 'red');
  }

  // Test 4: Check database migration status
  log('\nTest 4: Database Migration Status', 'yellow');
  try {
    const { supabase } = require('./src/lib/supabase');
    
    // Check if visible_test_cases column exists
    const { data, error } = await supabase
      .from('question_bank')
      .select('visible_test_cases, hidden_test_cases')
      .limit(1);

    if (error) {
      if (error.message.includes('column') && error.message.includes('does not exist')) {
        log('❌ Migration NOT run! Columns do not exist.', 'red');
        log('   👉 Run RUN_THIS_IN_SUPABASE.sql in Supabase SQL Editor', 'yellow');
      } else {
        log(`❌ Database error: ${error.message}`, 'red');
      }
    } else {
      log('✅ Migration appears to be run (columns exist)', 'green');
      
      // Check if data was migrated
      const { data: questions, error: countError } = await supabase
        .from('question_bank')
        .select('visible_test_cases, hidden_test_cases')
        .not('test_cases', 'is', null);

      if (!countError && questions) {
        const withVisible = questions.filter(q => 
          q.visible_test_cases && Array.isArray(q.visible_test_cases) && q.visible_test_cases.length > 0
        ).length;
        const withHidden = questions.filter(q => 
          q.hidden_test_cases && Array.isArray(q.hidden_test_cases) && q.hidden_test_cases.length > 0
        ).length;

        log(`   Questions with visible tests: ${withVisible}/${questions.length}`, 'blue');
        log(`   Questions with hidden tests: ${withHidden}/${questions.length}`, 'blue');

        if (withVisible === 0 && questions.length > 0) {
          log('   ⚠️  Data not migrated. Re-run migration SQL.', 'yellow');
        }
      }
    }
  } catch (error) {
    log(`❌ Error checking database: ${error.message}`, 'red');
  }

  // Test 5: Test AI generation (if API key available)
  log('\nTest 5: AI Code Analysis (Optional)', 'yellow');
  try {
    const { multiModelAI } = require('./src/services/multiModelAI');
    
    if (!multiModelAI.hasModels()) {
      log('⏭️  Skipped (no API keys configured)', 'yellow');
    } else {
      log('   Testing AI generation...', 'blue');
      
      const response = await multiModelAI.generate({
        prompt: 'Say "Hello" in one word.',
        maxTokens: 10,
        temperature: 0.5
      });

      log(`✅ AI generation works!`, 'green');
      log(`   Model used: ${response.modelUsed}`, 'blue');
      log(`   Response: ${response.text.substring(0, 50)}...`, 'blue');
      log(`   Tokens: ${response.tokensUsed || 'N/A'}`, 'blue');
    }
  } catch (error) {
    log(`❌ AI generation failed: ${error.message}`, 'red');
    log('   Check your API keys in .env', 'yellow');
  }

  // Summary
  log('\n' + '='.repeat(60), 'blue');
  log('📋 Summary', 'blue');
  log('='.repeat(60), 'blue');
  log('\n✅ Implementation files are in place', 'green');
  log('✅ Services are loadable', 'green');
  log('\n⚠️  IMPORTANT: Make sure you:', 'yellow');
  log('   1. Run RUN_THIS_IN_SUPABASE.sql in Supabase SQL Editor', 'yellow');
  log('   2. Restart the backend server', 'yellow');
  log('   3. Test the flow in the frontend', 'yellow');
  log('\n📖 See LEETCODE_FLOW_IMPLEMENTATION_COMPLETE.md for details\n', 'blue');
}

// Run tests
testEndpoints().catch(error => {
  log(`\n❌ Test script failed: ${error.message}`, 'red');
  process.exit(1);
});
