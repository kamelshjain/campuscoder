// Script to make a user an admin
// Usage: node make-admin.js <user-email>

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function makeAdmin(email) {
  if (!email) {
    console.error('❌ Please provide a user email');
    console.log('Usage: node make-admin.js <user-email>');
    process.exit(1);
  }

  try {
    // Find user by email
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (findError || !user) {
      console.error(`❌ User not found with email: ${email}`);
      console.log('\nMake sure the user has registered first!');
      process.exit(1);
    }

    console.log(`\n📋 Found user:`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Current Role: ${user.role}`);
    console.log(`   College ID: ${user.college_id || 'None'}`);

    // Update user role to admin
    const { data: updated, error: updateError } = await supabase
      .from('users')
      .update({ role: 'admin' })
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error(`❌ Error updating user: ${updateError.message}`);
      process.exit(1);
    }

    console.log(`\n✅ Successfully updated user to admin!`);
    console.log(`   Email: ${updated.email}`);
    console.log(`   New Role: ${updated.role}`);
    console.log(`\n🎉 ${updated.email} is now an admin!`);
    console.log(`\nThey can now:`);
    console.log(`   - Access the admin panel at /admin`);
    console.log(`   - Manage colleges`);
    console.log(`   - View all system data`);

  } catch (error) {
    console.error(`❌ Unexpected error: ${error.message}`);
    process.exit(1);
  }
}

// Get email from command line arguments
const email = process.argv[2];
makeAdmin(email);
