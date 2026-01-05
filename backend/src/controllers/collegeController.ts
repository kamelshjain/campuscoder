import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

// Get all colleges
export async function getColleges(req: Request, res: Response) {
  try {
    const { data: colleges, error } = await supabase
      .from('colleges')
      .select('id, name, created_at')
      .order('name');

    if (error) {
      return res.status(500).json({ 
        error: 'Failed to fetch colleges',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json({
      colleges: colleges || []
    });
  } catch (error) {
    console.error('Get colleges error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch colleges',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Create a new college
export async function createCollege(req: Request, res: Response) {
  try {
    const { name } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        error: 'College name is required',
        code: 'MISSING_NAME'
      });
    }

    // Check if college already exists
    const { data: existing, error: checkError } = await supabase
      .from('colleges')
      .select('id')
      .eq('name', name.trim())
      .single();

    if (existing) {
      return res.status(400).json({ 
        error: 'College with this name already exists',
        code: 'DUPLICATE_COLLEGE'
      });
    }

    // Create the college
    const { data: college, error } = await supabase
      .from('colleges')
      .insert({
        name: name.trim()
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ 
        error: 'Failed to create college',
        code: 'CREATE_ERROR',
        details: error.message
      });
    }

    return res.status(201).json({
      message: 'College created successfully',
      college
    });
  } catch (error) {
    console.error('Create college error:', error);
    return res.status(500).json({ 
      error: 'Failed to create college',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Update a college
export async function updateCollege(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        error: 'College name is required',
        code: 'MISSING_NAME'
      });
    }

    // Check if college exists
    const { data: existing, error: checkError } = await supabase
      .from('colleges')
      .select('id')
      .eq('id', id)
      .single();

    if (checkError || !existing) {
      return res.status(404).json({ 
        error: 'College not found',
        code: 'COLLEGE_NOT_FOUND'
      });
    }

    // Check if new name conflicts with another college
    const { data: duplicate } = await supabase
      .from('colleges')
      .select('id')
      .eq('name', name.trim())
      .neq('id', id)
      .single();

    if (duplicate) {
      return res.status(400).json({ 
        error: 'College with this name already exists',
        code: 'DUPLICATE_COLLEGE'
      });
    }

    // Update the college
    const { data: college, error } = await supabase
      .from('colleges')
      .update({ name: name.trim() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ 
        error: 'Failed to update college',
        code: 'UPDATE_ERROR',
        details: error.message
      });
    }

    return res.status(200).json({
      message: 'College updated successfully',
      college
    });
  } catch (error) {
    console.error('Update college error:', error);
    return res.status(500).json({ 
      error: 'Failed to update college',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Delete a college
export async function deleteCollege(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Check if college exists
    const { data: existing, error: checkError } = await supabase
      .from('colleges')
      .select('id')
      .eq('id', id)
      .single();

    if (checkError || !existing) {
      return res.status(404).json({ 
        error: 'College not found',
        code: 'COLLEGE_NOT_FOUND'
      });
    }

    // Check if college has associated students
    const { data: students, error: studentsError } = await supabase
      .from('users')
      .select('id')
      .eq('college_id', id)
      .limit(1);

    if (studentsError) {
      return res.status(500).json({ 
        error: 'Failed to check for associated students',
        code: 'CHECK_ERROR',
        details: studentsError.message
      });
    }

    if (students && students.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete college with associated students',
        code: 'COLLEGE_HAS_STUDENTS',
        details: 'Please reassign or remove students before deleting this college'
      });
    }

    // Delete the college
    const { error } = await supabase
      .from('colleges')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ 
        error: 'Failed to delete college',
        code: 'DELETE_ERROR',
        details: error.message
      });
    }

    return res.status(200).json({
      message: 'College deleted successfully'
    });
  } catch (error) {
    console.error('Delete college error:', error);
    return res.status(500).json({ 
      error: 'Failed to delete college',
      code: 'INTERNAL_ERROR'
    });
  }
}
