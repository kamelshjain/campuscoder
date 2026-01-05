import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

// Register a new user
export async function register(req: Request, res: Response) {
  try {
    const { email, password, college_id, role = 'student' } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required',
        code: 'MISSING_FIELDS'
      });
    }

    // Validate college_id if role is student
    if (role === 'student' && !college_id) {
      return res.status(400).json({ 
        error: 'College selection is required for students',
        code: 'MISSING_COLLEGE'
      });
    }

    // Verify college exists if provided
    if (college_id) {
      const { data: college, error: collegeError } = await supabase
        .from('colleges')
        .select('id')
        .eq('id', college_id)
        .single();

      if (collegeError || !college) {
        return res.status(400).json({ 
          error: 'Invalid college selection',
          code: 'INVALID_COLLEGE'
        });
      }
    }

    // Create auth user with Supabase
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true // Auto-confirm email for simplicity
    });

    if (authError) {
      return res.status(400).json({ 
        error: authError.message,
        code: 'AUTH_ERROR'
      });
    }

    if (!authData.user) {
      return res.status(500).json({ 
        error: 'Failed to create user',
        code: 'USER_CREATION_FAILED'
      });
    }

    // Create user profile in users table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email,
        role,
        college_id: college_id || null
      })
      .select()
      .single();

    if (profileError) {
      // Rollback: delete auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      
      return res.status(500).json({ 
        error: 'Failed to create user profile',
        code: 'PROFILE_CREATION_FAILED',
        details: profileError.message
      });
    }

    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        college_id: profile.college_id
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ 
      error: 'Registration failed',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Login user
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required',
        code: 'MISSING_FIELDS'
      });
    }

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    if (!data.user || !data.session) {
      return res.status(401).json({ 
        error: 'Login failed',
        code: 'LOGIN_FAILED'
      });
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('id, email, role, college_id')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(500).json({ 
        error: 'Failed to fetch user profile',
        code: 'PROFILE_FETCH_FAILED'
      });
    }

    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        college_id: profile.college_id
      },
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ 
      error: 'Login failed',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get current user
export async function getCurrentUser(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Not authenticated',
        code: 'NOT_AUTHENTICATED'
      });
    }

    // Fetch full user profile with college info
    const { data: profile, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        role,
        college_id,
        created_at,
        colleges (
          id,
          name
        )
      `)
      .eq('id', req.user.id)
      .single();

    if (error || !profile) {
      return res.status(404).json({ 
        error: 'User profile not found',
        code: 'PROFILE_NOT_FOUND'
      });
    }

    return res.status(200).json({
      user: profile
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch user',
      code: 'INTERNAL_ERROR'
    });
  }
}
