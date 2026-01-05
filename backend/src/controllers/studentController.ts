import { Request, Response } from 'express';
import * as XLSX from 'xlsx';
import { supabase } from '../lib/supabase';

interface ImportRow {
  name: string;
  email: string;
  college: string;
}

interface ImportResult {
  success: number;
  errors: Array<{
    row: number;
    name?: string;
    email?: string;
    college?: string;
    error: string;
  }>;
}

// Get all students (instructor/admin only)
export async function getStudents(req: Request, res: Response) {
  try {
    // Check if user is instructor or admin
    if (!req.user || (req.user.role !== 'instructor' && req.user.role !== 'admin')) {
      return res.status(403).json({
        error: 'Only instructors and admins can view student roster',
        code: 'FORBIDDEN'
      });
    }

    // Fetch students with college information
    const { data: students, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        role,
        created_at,
        colleges (
          id,
          name
        )
      `)
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching students:', error);
      return res.status(500).json({
        error: 'Failed to fetch students',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(students);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Import students from Excel file
export async function importStudents(req: Request, res: Response) {
  try {
    // Check if user is instructor or admin
    if (!req.user || (req.user.role !== 'instructor' && req.user.role !== 'admin')) {
      return res.status(403).json({
        error: 'Only instructors and admins can import students',
        code: 'FORBIDDEN'
      });
    }

    // Check if file was uploaded
    if (!req.body.fileData) {
      return res.status(400).json({
        error: 'No file data provided',
        code: 'MISSING_FILE'
      });
    }

    // Parse base64 file data
    const buffer = Buffer.from(req.body.fileData, 'base64');
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      return res.status(400).json({
        error: 'Excel file is empty',
        code: 'EMPTY_FILE'
      });
    }

    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json<ImportRow>(worksheet);

    if (data.length === 0) {
      return res.status(400).json({
        error: 'No data found in Excel file',
        code: 'NO_DATA'
      });
    }

    // Fetch all colleges for validation
    const { data: colleges, error: collegesError } = await supabase
      .from('colleges')
      .select('id, name');

    if (collegesError) {
      return res.status(500).json({
        error: 'Failed to fetch colleges',
        code: 'COLLEGE_FETCH_FAILED'
      });
    }

    const collegeMap = new Map(
      colleges?.map(c => [c.name.toLowerCase().trim(), c.id]) || []
    );

    const result: ImportResult = {
      success: 0,
      errors: []
    };

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2; // Excel rows start at 1, header is row 1

      // Validate required fields
      if (!row.name || !row.email || !row.college) {
        result.errors.push({
          row: rowNumber,
          name: row.name,
          email: row.email,
          college: row.college,
          error: 'Missing required fields (name, email, or college)'
        });
        continue;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(row.email.trim())) {
        result.errors.push({
          row: rowNumber,
          name: row.name,
          email: row.email,
          college: row.college,
          error: 'Invalid email format'
        });
        continue;
      }

      // Find college ID
      const collegeName = row.college.toLowerCase().trim();
      const collegeId = collegeMap.get(collegeName);

      if (!collegeId) {
        result.errors.push({
          row: rowNumber,
          name: row.name,
          email: row.email,
          college: row.college,
          error: `College '${row.college}' not found in system`
        });
        continue;
      }

      // Generate a default password (in production, send email with reset link)
      const defaultPassword = `Student${Math.random().toString(36).slice(-8)}!`;

      try {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: row.email.trim(),
          password: defaultPassword,
          email_confirm: true
        });

        if (authError) {
          result.errors.push({
            row: rowNumber,
            name: row.name,
            email: row.email,
            college: row.college,
            error: authError.message
          });
          continue;
        }

        if (!authData.user) {
          result.errors.push({
            row: rowNumber,
            name: row.name,
            email: row.email,
            college: row.college,
            error: 'Failed to create user account'
          });
          continue;
        }

        // Create user profile
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email: row.email.trim(),
            role: 'student',
            college_id: collegeId
          });

        if (profileError) {
          // Rollback: delete auth user
          await supabase.auth.admin.deleteUser(authData.user.id);
          
          result.errors.push({
            row: rowNumber,
            name: row.name,
            email: row.email,
            college: row.college,
            error: 'Failed to create user profile'
          });
          continue;
        }

        result.success++;
      } catch (error) {
        result.errors.push({
          row: rowNumber,
          name: row.name,
          email: row.email,
          college: row.college,
          error: 'Unexpected error during account creation'
        });
      }
    }

    return res.status(200).json({
      message: 'Import completed',
      result: {
        total: data.length,
        success: result.success,
        failed: result.errors.length,
        errors: result.errors
      }
    });
  } catch (error) {
    console.error('Import error:', error);
    return res.status(500).json({
      error: 'Failed to import students',
      code: 'INTERNAL_ERROR'
    });
  }
}
