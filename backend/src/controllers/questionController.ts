import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';
import { parseQuestionBankExcel, validateQuestion } from '../services/excelParser';
import { testEvaluator } from '../services/testEvaluator';

// Upload questions from Excel file
export async function uploadQuestions(req: Request, res: Response) {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        code: 'VALIDATION_ERROR',
        details: 'Please upload an Excel file'
      });
    }

    // Validate file type
    const allowedMimeTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        error: 'Invalid file type',
        code: 'VALIDATION_ERROR',
        details: 'Only Excel files (.xlsx, .xls) are allowed'
      });
    }

    // Parse Excel file
    const parseResult = parseQuestionBankExcel(req.file.buffer);

    // If there are parsing errors, return them
    if (parseResult.errors.length > 0) {
      return res.status(400).json({
        error: 'Failed to parse Excel file',
        code: 'PARSE_ERROR',
        errors: parseResult.errors,
        questions_parsed: parseResult.questions.length
      });
    }

    // If no questions were parsed
    if (parseResult.questions.length === 0) {
      return res.status(400).json({
        error: 'No valid questions found',
        code: 'VALIDATION_ERROR',
        details: 'The Excel file contains no valid questions'
      });
    }

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Insert questions into database with visible/hidden test cases
    const questionsToInsert = parseResult.questions.map(q => ({
      title: q.title,
      question: q.question,
      difficulty_level: q.difficulty_level,
      language: q.language,
      visible_test_cases: q.visible_test_cases,
      hidden_test_cases: q.hidden_test_cases,
      college_id: userProfile.college_id,
      created_by: userId
    }));

    const { data: insertedQuestions, error: insertError } = await supabase
      .from('question_bank')
      .insert(questionsToInsert)
      .select();

    if (insertError) {
      console.error('Error inserting questions:', insertError);
      return res.status(500).json({
        error: 'Failed to save questions',
        code: 'INSERT_ERROR',
        details: insertError.message
      });
    }

    return res.status(201).json({
      message: 'Questions uploaded successfully',
      questions_created: insertedQuestions?.length || 0,
      questions: insertedQuestions
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get all questions with filtering
export async function getQuestions(req: Request, res: Response) {
  try {
    const { difficulty_level, language, search, page = '1', limit = '50' } = req.query;

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Build query
    let query = supabase
      .from('question_bank')
      .select('*', { count: 'exact' })
      .eq('college_id', userProfile.college_id);

    // Apply filters
    if (difficulty_level) {
      query = query.eq('difficulty_level', difficulty_level);
    }

    if (language) {
      query = query.eq('language', language);
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,question.ilike.%${search}%`);
    }

    // Apply pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limitNum - 1);

    const { data: questions, error, count } = await query;

    if (error) {
      console.error('Error fetching questions:', error);
      return res.status(500).json({
        error: 'Failed to fetch questions',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json({
      questions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count || 0,
        total_pages: Math.ceil((count || 0) / limitNum)
      }
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get question by ID
export async function getQuestionById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    const { data: question, error } = await supabase
      .from('question_bank')
      .select('*')
      .eq('id', id)
      .eq('college_id', userProfile.college_id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Question not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching question:', error);
      return res.status(500).json({
        error: 'Failed to fetch question',
        code: 'FETCH_ERROR',
        details: error.message
      });
    }

    return res.status(200).json(question);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Update question
export async function updateQuestion(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { title, question, difficulty_level, language, test_cases } = req.body;

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Check if question exists and belongs to user's college
    const { data: existingQuestion, error: fetchError } = await supabase
      .from('question_bank')
      .select('*')
      .eq('id', id)
      .eq('college_id', userProfile.college_id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Question not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching question:', fetchError);
      return res.status(500).json({
        error: 'Failed to fetch question',
        code: 'FETCH_ERROR',
        details: fetchError.message
      });
    }

    // Build update object
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (question !== undefined) updateData.question = question;
    if (difficulty_level !== undefined) updateData.difficulty_level = difficulty_level;
    if (language !== undefined) updateData.language = language;
    if (test_cases !== undefined) updateData.test_cases = test_cases;

    // Validate if we have data to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No fields to update',
        code: 'VALIDATION_ERROR'
      });
    }

    // Validate the updated question
    const updatedQuestion = { ...existingQuestion, ...updateData };
    const validationErrors = validateQuestion(updatedQuestion);
    
    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: validationErrors
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from('question_bank')
      .update(updateData)
      .eq('id', id)
      .eq('college_id', userProfile.college_id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating question:', updateError);
      return res.status(500).json({
        error: 'Failed to update question',
        code: 'UPDATE_ERROR',
        details: updateError.message
      });
    }

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Delete question
export async function deleteQuestion(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Check if question is used in any active tests
    const { data: activeTests, error: testsError } = await supabase
      .from('timed_tests')
      .select('id')
      .contains('questions', [{ question_id: id }])
      .in('status', ['in_progress', 'pending']);

    if (testsError) {
      console.error('Error checking active tests:', testsError);
      return res.status(500).json({
        error: 'Failed to check question usage',
        code: 'CHECK_ERROR',
        details: testsError.message
      });
    }

    if (activeTests && activeTests.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete question',
        code: 'VALIDATION_ERROR',
        details: 'Question is currently used in active tests'
      });
    }

    // Delete the question
    const { error: deleteError } = await supabase
      .from('question_bank')
      .delete()
      .eq('id', id)
      .eq('college_id', userProfile.college_id);

    if (deleteError) {
      console.error('Error deleting question:', deleteError);
      return res.status(500).json({
        error: 'Failed to delete question',
        code: 'DELETE_ERROR',
        details: deleteError.message
      });
    }

    return res.status(200).json({
      message: 'Question deleted successfully'
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Test code against a question's test cases
export async function testQuestionCode(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { code } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        error: 'Code is required',
        code: 'VALIDATION_ERROR'
      });
    }

    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Get question
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('*')
      .eq('id', id)
      .eq('college_id', userProfile.college_id)
      .single();

    if (questionError) {
      if (questionError.code === 'PGRST116') {
        return res.status(404).json({
          error: 'Question not found',
          code: 'NOT_FOUND'
        });
      }
      console.error('Error fetching question:', questionError);
      return res.status(500).json({
        error: 'Failed to fetch question',
        code: 'FETCH_ERROR',
        details: questionError.message
      });
    }

    // Validate test cases
    const validation = testEvaluator.validateTestCases(question.test_cases);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Invalid test cases',
        code: 'VALIDATION_ERROR',
        details: validation.errors
      });
    }

    // Evaluate code
    const evaluation = await testEvaluator.evaluateCode(
      code,
      question.language,
      question.test_cases
    );

    return res.status(200).json({
      message: 'Code evaluated successfully',
      evaluation: {
        score: evaluation.score,
        totalTests: evaluation.totalTests,
        passedTests: evaluation.passedTests,
        failedTests: evaluation.failedTests,
        allPassed: evaluation.allPassed,
        testResults: evaluation.testResults.map((result, index) => ({
          testNumber: index + 1,
          passed: result.passed,
          input: result.input,
          expected: result.expected,
          actual: result.actual,
          error: result.error,
          feedback: testEvaluator.getTestFeedback(result)
        })),
        executionError: evaluation.executionError
      }
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Get question bank statistics
export async function getQuestionStats(req: Request, res: Response) {
  try {
    // Get user's college_id
    const userId = req.user?.id;
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('college_id')
      .eq('id', userId)
      .single();

    if (profileError || !userProfile) {
      return res.status(500).json({
        error: 'Failed to fetch user profile',
        code: 'FETCH_ERROR',
        details: profileError?.message
      });
    }

    // Get total count
    const { count: totalCount, error: totalError } = await supabase
      .from('question_bank')
      .select('*', { count: 'exact', head: true })
      .eq('college_id', userProfile.college_id);

    if (totalError) {
      console.error('Error fetching total count:', totalError);
      return res.status(500).json({
        error: 'Failed to fetch statistics',
        code: 'FETCH_ERROR',
        details: totalError.message
      });
    }

    // Get counts by difficulty
    const { data: questions, error: questionsError } = await supabase
      .from('question_bank')
      .select('difficulty_level, language')
      .eq('college_id', userProfile.college_id);

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
      return res.status(500).json({
        error: 'Failed to fetch statistics',
        code: 'FETCH_ERROR',
        details: questionsError.message
      });
    }

    // Calculate statistics
    const byDifficulty = {
      easy: 0,
      medium: 0,
      hard: 0
    };

    const byLanguage: Record<string, number> = {};

    questions?.forEach(q => {
      if (q.difficulty_level) {
        byDifficulty[q.difficulty_level as keyof typeof byDifficulty]++;
      }
      if (q.language) {
        byLanguage[q.language] = (byLanguage[q.language] || 0) + 1;
      }
    });

    return res.status(200).json({
      total: totalCount || 0,
      by_difficulty: byDifficulty,
      by_language: byLanguage
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'INTERNAL_ERROR'
    });
  }
}

// Generate questions using AI
export async function generateQuestions(req: Request, res: Response) {
  try {
    const { count = 50 } = req.body;
    const userId = (req as any).user.id;

    // Get user's college
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('college_id, role')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.college_id) {
      return res.status(400).json({ error: 'User must be associated with a college' });
    }

    // Import the generator
    const { questionBankGenerator } = await import('../services/questionBankGenerator');

    // Generate questions
    const questions = await questionBankGenerator.generateQuestions(count, user.college_id);
    
    // Save to database
    const result = await questionBankGenerator.saveQuestionsToDatabase(questions, user.college_id);

    res.json({
      message: 'Questions generated successfully',
      generated: questions.length,
      saved: result.success,
      failed: result.failed
    });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ 
      error: 'Failed to generate questions',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
