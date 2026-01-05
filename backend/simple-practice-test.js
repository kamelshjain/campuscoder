require('dotenv').config();

console.log('\n🎯 PRACTICE MODE STATUS CHECK\n');
console.log('='.repeat(60));

// Check 1: Backend running
console.log('\n1️⃣  Backend Server:');
fetch('http://localhost:4000/health')
  .then(res => res.json())
  .then(data => {
    console.log('   ✅ Running on port 4000');
    console.log(`   Status: ${data.status}`);
  })
  .catch(() => {
    console.log('   ❌ Not running! Start with: npm run dev');
  });

// Check 2: Frontend running
setTimeout(() => {
  console.log('\n2️⃣  Frontend Server:');
  fetch('http://localhost:3000')
    .then(() => {
      console.log('   ✅ Running on port 3000');
    })
    .catch(() => {
      console.log('   ❌ Not running! Start with: npm run dev');
    });
}, 500);

// Summary
setTimeout(() => {
  console.log('\n' + '='.repeat(60));
  console.log('NEXT STEPS:');
  console.log('='.repeat(60));
  console.log('\n1. Make sure you ran the SQL in Supabase');
  console.log('   File: QUICK_FIX_PRACTICE_RLS.sql\n');
  console.log('2. Go to: http://localhost:3000/practice');
  console.log('3. Log in if not already logged in');
  console.log('4. Click on any topic (e.g., "Arrays")');
  console.log('5. You should see questions!\n');
  console.log('If you still see errors:');
  console.log('  - Check browser console (F12)');
  console.log('  - Make sure you\'re logged in');
  console.log('  - Try hard refresh (Ctrl+Shift+R)\n');
}, 1000);
