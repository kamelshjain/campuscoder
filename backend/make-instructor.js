// Script to make a user an instructor
// Usage: node make-instructor.js <user-email> <college-name>

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function makeInstructor(email, collegeName) {
  if (!email) {
    console.error('❌ Please provide a user email');
    console.log('Usage: node make-instructor.js <user-email> [college-name]');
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
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Current Role: ${user.role}`);

    let collegeId = user.college_id;

    // If college name provided, find or create it
    if (collegeName) {
      const { data: college, error: collegeError } = await supabase
        .from('colleges')
        .select('*')
        .eq('name', collegeName)
        .single();

      if (college) {
        collegeId = college.id;
        console.log(`   Found college: ${college.name}`);
      } else {
        // Create new college
        const { data: newCollege, error: createError } = await supabase
          .from('colleges')
          .insert({ name: collegeName })
          .select()
          .single();

        if (createError) {
          console.error(`❌ Error creating college: ${createError.message}`);
          process.exit(1);
        }

        collegeId = newCollege.id;
        console.log(`   Created new college: ${newCollege.name}`);
      }
    }

    // Update user role to instructor
    const updateData = { role: 'instructor' };
    if (collegeId) {
      updateData.college_id = collegeId;
    }

    const { data: updated, error: updateError } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error(`❌ Error updating user: ${updateError.message}`);
      process.exit(1);
    }

    console.log(`\n✅ Successfully updated user to instructor!`);
    console.log(`   Name: ${updated.name}`);
    console.log(`   Email: ${updated.email}`);
    console.log(`   New Role: ${updated.role}`);
    if (updated.college_id) {
      console.log(`   College ID: ${updated.college_id}`);
    }
    console.log(`\n🎉 ${updated.name} is now an instructor!`);
    console.log(`\nThey can now:`);
    console.log(`   - Access the instructor dashboard at /instructor/dashboard`);
    console.log(`   - Create and manage assignments`);
    console.log(`   - View student submissions`);
    console.log(`   - Run plagiarism detection`);
    console.log(`   - Import students`);

  } catch (error) {
    console.error(`❌ Unexpected error: ${error.message}`);
    process.exit(1);
  }
}

// Get arguments from command line
const email = process.argv[2];
const collegeName = process.argv[3];
makeInstructor(email, collegeName);
