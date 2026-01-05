# Supabase Quick Reference

Quick reference for common Supabase operations in Campus Coder.

## Import Supabase Client

```typescript
// Backend (with service key - bypasses RLS)
import { supabase } from '../lib/supabase';

// Frontend (with anon key - respects RLS)
import { supabase } from '../lib/supabase';
```

## Common Database Operations

### Query Data

```typescript
// Get all colleges
const { data, error } = await supabase
  .from('colleges')
  .select('*');

// Get single record
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single();

// Get with joins
const { data, error } = await supabase
  .from('users')
  .select('*, colleges(*)')
  .eq('id', userId)
  .single();

// Filter results
const { data, error } = await supabase
  .from('assignments')
  .select('*')
  .eq('language', 'javascript')
  .order('created_at', { ascending: false });
```

### Insert Data

```typescript
// Insert single record
const { data, error } = await supabase
  .from('colleges')
  .insert({ name: 'New College' })
  .select()
  .single();

// Insert multiple records
const { data, error } = await supabase
  .from('colleges')
  .insert([
    { name: 'College A' },
    { name: 'College B' }
  ])
  .select();
```

### Update Data

```typescript
// Update record
const { data, error } = await supabase
  .from('assignments')
  .update({ title: 'Updated Title' })
  .eq('id', assignmentId)
  .select()
  .single();
```

### Delete Data

```typescript
// Delete record
const { error } = await supabase
  .from('colleges')
  .delete()
  .eq('id', collegeId);
```

### Upsert (Insert or Update)

```typescript
// Upsert code draft (unique on assignment_id + student_id)
const { data, error } = await supabase
  .from('code_drafts')
  .upsert({
    assignment_id: assignmentId,
    student_id: studentId,
    code: codeContent,
    updated_at: new Date().toISOString()
  })
  .select()
  .single();
```

## Authentication Operations

### Backend (Service Key)

```typescript
// Create user account
const { data, error } = await supabase.auth.admin.createUser({
  email: 'student@example.com',
  password: 'securepassword',
  email_confirm: true
});

// Get user by ID
const { data, error } = await supabase.auth.admin.getUserById(userId);

// Delete user
const { error } = await supabase.auth.admin.deleteUser(userId);
```

### Frontend (Anon Key)

```typescript
// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'student@example.com',
  password: 'securepassword'
});

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'student@example.com',
  password: 'securepassword'
});

// Get current user
const { data: { user }, error } = await supabase.auth.getUser();

// Sign out
const { error } = await supabase.auth.signOut();

// Listen to auth changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log(event, session);
});
```

## Helper Functions

### Backend Helpers

```typescript
import { getUserById, hasRole } from '../lib/supabase';

// Get user by ID
const user = await getUserById(userId);

// Check if user has role
const isInstructor = await hasRole(userId, ['instructor', 'admin']);
```

### Frontend Helpers

```typescript
import { getCurrentUser, getUserProfile, signOut } from '../lib/supabase';

// Get current authenticated user
const user = await getCurrentUser();

// Get user profile with college info
const profile = await getUserProfile(userId);

// Sign out
await signOut();
```

## Error Handling

```typescript
const { data, error } = await supabase
  .from('assignments')
  .select('*');

if (error) {
  console.error('Database error:', error.message);
  // Handle error appropriately
  throw new Error(`Failed to fetch assignments: ${error.message}`);
}

// Use data safely
console.log(data);
```

## Real-time Subscriptions (Optional)

```typescript
// Subscribe to changes on a table
const channel = supabase
  .channel('assignments-changes')
  .on(
    'postgres_changes',
    {
      event: '*', // 'INSERT', 'UPDATE', 'DELETE', or '*'
      schema: 'public',
      table: 'assignments'
    },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();

// Unsubscribe when done
channel.unsubscribe();
```

## TypeScript Types

```typescript
import type {
  College,
  User,
  Assignment,
  Submission,
  CodeDraft,
  HintRequest,
  TestCase,
  TestResult
} from '../types/database';

// Use types for type safety
const assignment: Assignment = {
  id: '...',
  title: 'Problem 1',
  description: 'Solve this problem',
  language: 'javascript',
  test_cases: [],
  created_by: '...',
  created_at: new Date().toISOString()
};
```

## Common Patterns

### Check if User Exists

```typescript
const { data, error } = await supabase
  .from('users')
  .select('id')
  .eq('email', email)
  .maybeSingle();

if (data) {
  console.log('User exists');
} else {
  console.log('User does not exist');
}
```

### Get Count

```typescript
const { count, error } = await supabase
  .from('submissions')
  .select('*', { count: 'exact', head: true })
  .eq('assignment_id', assignmentId);

console.log(`Total submissions: ${count}`);
```

### Pagination

```typescript
const pageSize = 20;
const page = 1;

const { data, error } = await supabase
  .from('submissions')
  .select('*')
  .range((page - 1) * pageSize, page * pageSize - 1)
  .order('submitted_at', { ascending: false });
```

## Troubleshooting

### "Row Level Security policy violation"

- Make sure you're using the correct client (service key for backend, anon key for frontend)
- Check that RLS policies are set up correctly
- Verify the user has the correct role for the operation

### "relation does not exist"

- Make sure you've run the schema.sql migration
- Check that the table name is spelled correctly
- Verify you're connected to the correct Supabase project

### "duplicate key value violates unique constraint"

- Check for existing records before inserting
- Use upsert instead of insert if you want to update existing records
- Ensure unique fields (like email) are actually unique

## Resources

- [Supabase JavaScript Client Docs](https://supabase.com/docs/reference/javascript)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
