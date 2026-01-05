-- Temporary fix to allow login
-- Run this in Supabase SQL Editor

-- Temporarily allow anyone to read users table
-- (We'll fix this properly after you can login)
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Instructors and admins can read all users" ON users;

-- Create a temporary permissive policy
CREATE POLICY "Temp: Anyone authenticated can read users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- This allows any logged-in user to read the users table
-- After you successfully login, we can make this more restrictive
