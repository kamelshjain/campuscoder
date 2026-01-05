import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

/**
 * Practice Mode Controller
 * Handles practice mode operations
 */

/**
 * Get all topics
 * GET /api/practice/topics
 */
export const getTopics = async (req: Request, res: Response) => {
  try {
    const { data: topics, error } = await supabase
      .from('topics')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;

    // Get question count for each topic
    const topicsWithCounts = await Promise.all(
      topics.map(async (topic) => {
        const { count } = await supabase
          .from('question_topics')
          .select('*', { count: 'exact', head: true })
          .eq('topic_id', topic.id);

        return {
          ...topic,
          questionCount: count || 0
        };
      })
    );

    res.json({ topics: topicsWithCounts });
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch topics',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get questions for a topic
 * GET /api/practice/topics/:id/questions
 */
export const getTopicQuestions = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { difficulty } = req.query;

    console.log(`Fetching questions for topic: ${id}, difficulty: ${difficulty || 'all'}`);

    // First, get question IDs for this topic
    const { data: questionTopics, error: qtError } = await supabase
      .from('question_topics')
      .select('question_id')
      .eq('topic_id', id);

    if (qtError) {
      console.error('Error fetching question topics:', qtError);
      throw qtError;
    }

    if (!questionTopics || questionTopics.length === 0) {
      console.log('No questions found for this topic');
      return res.json({ questions: [] });
    }

    const questionIds = questionTopics.map(qt => qt.question_id);
    console.log(`Found ${questionIds.length} question IDs`);

    // Now fetch the actual questions
    let query = supabase
      .from('question_bank')
      .select('id, title, difficulty_level, language')
      .in('id', questionIds);

    // Filter by difficulty if specified
    if (difficulty) {
      query = query.eq('difficulty_level', difficulty);
    }

    const { data: questions, error: questionsError } = await query;

    if (questionsError) {
      console.error('Error fetching questions:', questionsError);
      throw questionsError;
    }

    console.log(`Fetched ${questions?.length || 0} questions`);

    res.json({ questions: questions || [] });
  } catch (error) {
    console.error('Error fetching topic questions:', error);
    res.status(500).json({ 
      error: 'Failed to fetch questions',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get question details for practice
 * GET /api/practice/questions/:id
 */
export const getPracticeQuestion = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    // Get question details
    const { data: question, error: questionError } = await supabase
      .from('question_bank')
      .select('*')
      .eq('id', id)
      .single();

    if (questionError) throw questionError;

    // Get practice session if exists
    const { data: session } = await supabase
      .from('practice_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('question_id', id)
      .single();

    // Get hints
    const { data: hints } = await supabase
      .from('question_hints')
      .select('*')
      .eq('question_id', id)
      .order('hint_order', { ascending: true });

    res.json({
      question,
      session: session || null,
      hints: hints || [],
      hintsAvailable: (hints || []).length
    });
  } catch (error) {
    console.error('Error fetching practice question:', error);
    res.status(500).json({ 
      error: 'Failed to fetch question',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Submit practice solution
 * POST /api/practice/questions/:id/submit
 */
export const submitPracticeSolution = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { code } = req.body;
    const userId = (req as any).user.id;

    // Get or create practice session
    const { data: existingSession } = await supabase
      .from('practice_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('question_id', id)
      .single();

    const attempts = (existingSession?.attempts || 0) + 1;

    // TODO: Evaluate code (integrate with testEvaluator)
    const score = 100; // Placeholder

    // Update or create session
    const sessionData = {
      user_id: userId,
      question_id: id,
      attempts,
      solved: score >= 70,
      last_code: code,
      best_score: Math.max(score, existingSession?.best_score || 0),
      updated_at: new Date().toISOString()
    };

    const { data: session, error } = await supabase
      .from('practice_sessions')
      .upsert(sessionData, { onConflict: 'user_id,question_id' })
      .select()
      .single();

    if (error) throw error;

    res.json({
      session,
      score,
      message: score >= 70 ? 'Great job!' : 'Keep trying!'
    });
  } catch (error) {
    console.error('Error submitting solution:', error);
    res.status(500).json({ 
      error: 'Failed to submit solution',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get hints for a question
 * GET /api/practice/questions/:id/hints
 */
export const getHints = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const { data: hints, error } = await supabase
      .from('question_hints')
      .select('*')
      .eq('question_id', id)
      .order('hint_order', { ascending: true });

    if (error) throw error;

    // Update practice session to track hint usage
    await supabase
      .from('practice_sessions')
      .upsert({
        user_id: userId,
        question_id: id,
        hints_used: hints.length,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,question_id' });

    res.json({ hints });
  } catch (error) {
    console.error('Error fetching hints:', error);
    res.status(500).json({ 
      error: 'Failed to fetch hints',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get solution for a question
 * GET /api/practice/questions/:id/solution
 */
export const getSolution = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;
    const { language } = req.query;

    let query = supabase
      .from('question_solutions')
      .select('*')
      .eq('question_id', id);

    if (language) {
      query = query.eq('language', language);
    }

    const { data: solutions, error } = await query;

    if (error) throw error;

    // Update practice session to track solution viewing
    await supabase
      .from('practice_sessions')
      .upsert({
        user_id: userId,
        question_id: id,
        solution_viewed: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,question_id' });

    res.json({ solutions });
  } catch (error) {
    console.error('Error fetching solution:', error);
    res.status(500).json({ 
      error: 'Failed to fetch solution',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get user practice progress
 * GET /api/practice/progress
 */
export const getProgress = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get overall stats
    const { data: sessions, error: sessionsError } = await supabase
      .from('practice_sessions')
      .select('*')
      .eq('user_id', userId);

    if (sessionsError) throw sessionsError;

    const totalAttempts = sessions.reduce((sum, s) => sum + s.attempts, 0);
    const totalSolved = sessions.filter(s => s.solved).length;
    const totalTime = sessions.reduce((sum, s) => sum + (s.time_spent || 0), 0);

    // Get topic progress
    const { data: topicProgress, error: topicError } = await supabase
      .from('user_topic_progress')
      .select(`
        *,
        topics (
          id,
          name,
          icon
        )
      `)
      .eq('user_id', userId);

    if (topicError) throw topicError;

    res.json({
      overall: {
        totalAttempts,
        totalSolved,
        totalTime,
        totalQuestions: sessions.length
      },
      topics: topicProgress
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ 
      error: 'Failed to fetch progress',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
