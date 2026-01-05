require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function checkUserRole() {
  const email = 'kushpalakjain@gmail.com';
  
  console.log(`\nChecking role for: ${email}\n`);
  
  try {
    // Get user from auth
    const { data: { users }, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.error('Error fetching auth users:', authError);
      return;
    }
    
    const authUser = users.find(u => u.email === email);
    
    if (!authUser) {
      console.log('❌ User not found in auth system');
      return;
    }
    
    console.log('✅ User found in auth system');
    console.log('   User ID:', authUser.id);
    console.log('   Email:', authUser.email);
    
    // Get user from users table
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (profileError) {
      console.log('\n❌ User not found in users table');
      console.log('   Error:', profileError.message);
      return;
    }
    
    console.log('\n✅ User profile found');
    console.log('   Role:', userProfile.role);
    console.log('   College ID:', userProfile.college_id);
    console.log('   Created:', userProfile.created_at);
    
    if (userProfile.role === 'instructor' || userProfile.role === 'admin') {
      console.log('\n✅ User has permission to upload questions');
    } else {
      console.log('\n❌ User does NOT have permission (role is "' + userProfile.role + '")');
      console.log('   Run: node backend/make-instructor.js');
    }
    
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

checkUserRole();
