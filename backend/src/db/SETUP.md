# Supabase Database Setup Guide

This guide will walk you through setting up the Supabase database for Campus Coder.

## Prerequisites

- A Supabase account (sign up at https://supabase.com)
- Access to your Supabase project dashboard

## Step 1: Create a Supabase Project

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Fill in the project details:
   - **Name**: campus-coder (or your preferred name)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose the region closest to your users
4. Click "Create new project" and wait for it to initialize (takes ~2 minutes)

## Step 2: Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (for frontend)
   - **service_role** key (for backend) - ⚠️ Keep this secret!

## Step 3: Configure Environment Variables

### Backend Configuration

1. Navigate to the `backend/` directory
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` and update the Supabase values:
   ```
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_SERVICE_KEY=your_service_role_key_here
   ```

### Frontend Configuration

1. Navigate to the `frontend/` directory
2. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
3. Edit `.env.local` and update the Supabase values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

## Step 4: Run Database Migrations

1. In your Supabase project dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy the contents of `schema.sql` and paste it into the editor
4. Click "Run" to execute the schema creation
5. Create another new query
6. Copy the contents of `rls-policies.sql` and paste it into the editor
7. Click "Run" to execute the RLS policies

## Step 5: Verify the Setup

1. Go to **Table Editor** in your Supabase dashboard
2. You should see the following tables:
   - colleges
   - users
   - assignments
   - submissions
   - code_drafts
   - hint_requests

3. Check that the `colleges` table has 3 sample entries:
   - Sample University
   - Tech Institute
   - Community College

## Step 6: Configure Authentication

1. Go to **Authentication** → **Providers** in your Supabase dashboard
2. Enable **Email** provider (should be enabled by default)
3. Configure email templates if desired (optional)

## Step 7: Test the Connection

### Test Backend Connection

```bash
cd backend
npm run dev
```

The server should start without errors. Check the console for any Supabase connection issues.

### Test Frontend Connection

```bash
cd frontend
npm run dev
```

The app should start without errors. Open http://localhost:3000 in your browser.

## Troubleshooting

### "Missing required Supabase environment variables"

- Make sure you've created the `.env` (backend) and `.env.local` (frontend) files
- Verify that the environment variable names match exactly
- Restart your development servers after changing environment variables

### "Failed to fetch user" or RLS policy errors

- Make sure you've run both `schema.sql` AND `rls-policies.sql`
- Check that RLS is enabled on all tables
- Verify that the policies were created successfully in the Supabase dashboard

### Connection timeout or network errors

- Verify your Supabase project URL is correct
- Check that your API keys are valid
- Ensure your Supabase project is active (not paused)

## Database Schema Overview

```
colleges
├── id (uuid, PK)
├── name (text, unique)
└── created_at (timestamp)

users (extends auth.users)
├── id (uuid, PK, FK to auth.users)
├── email (text, unique)
├── role (enum: student/instructor/admin)
├── college_id (uuid, FK to colleges)
└── created_at (timestamp)

assignments
├── id (uuid, PK)
├── title (text)
├── description (text)
├── language (text)
├── test_cases (jsonb)
├── created_by (uuid, FK to users)
└── created_at (timestamp)

submissions
├── id (uuid, PK)
├── assignment_id (uuid, FK to assignments)
├── student_id (uuid, FK to users)
├── code (text)
├── status (enum: draft/submitted)
├── test_results (jsonb)
└── submitted_at (timestamp)

code_drafts
├── id (uuid, PK)
├── assignment_id (uuid, FK to assignments)
├── student_id (uuid, FK to users)
├── code (text)
└── updated_at (timestamp)

hint_requests
├── id (uuid, PK)
├── student_id (uuid, FK to users)
├── assignment_id (uuid, FK to assignments)
├── code_snapshot (text)
├── hints (jsonb)
├── confidence (integer, 0-100)
└── created_at (timestamp)
```

## Next Steps

After completing this setup:

1. Test user registration and authentication
2. Create test assignments
3. Verify that RLS policies are working correctly
4. Proceed with implementing the remaining features

## Security Notes

- ⚠️ **NEVER** commit your `.env` or `.env.local` files to version control
- ⚠️ The `service_role` key bypasses RLS - only use it server-side
- ⚠️ The `anon` key is safe for client-side use and respects RLS policies
- Keep your database password secure
- Regularly review and update RLS policies as needed
