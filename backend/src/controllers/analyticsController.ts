import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

/**
 * Analytics Controller
 * Handles user analytics and performance tracking
 */

/**
 * Get user analytics dashboard
 * GET /api/analytics/dashboard
 */
export const getAnalyticsDashboard = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get overall analytics
    const { data: analytics, error: analyticsError } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (analyticsError && analyticsError.code !== 'PGRST116') {
      throw analyticsError;
    }

    // Get recent activity (last 30 days)
    const { data: recentActivity, error: activityError } = await supabase
      .from('daily_activity')
      .select('*')
      .eq('user_id', userId)
      .gte('date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (activityError) throw activityError;

    // Get weak areas
    const { data: weakAreas, error: weakError } = await supabase
      .from('weak_areas')
      .select(`
        *,
        topics (
          id,
          name,
          icon
        )
      `)
      .eq('user_id', userId)
      .order('average_score', { ascending: true })
      .limit(5);

    if (weakError) throw weakError;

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
      analytics: analytics || {
        total_problems_solved: 0,
        total_tests_taken: 0,
        average_score: 0,
        current_streak: 0,
        longest_streak: 0,
        easy_solved: 0,
        medium_solved: 0,
        hard_solved: 0
      },
      recentActivity: recentActivity || [],
      weakAreas: weakAreas || [],
      topicProgress: topicProgress || []
    });
  } catch (error) {
    console.error('Error fetching analytics dashboard:', error);
    res.status(500).json({ 
      error: 'Failed to fetch analytics',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get performance over time
 * GET /api/analytics/performance
 */
export const getPerformanceOverTime = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { days = 30 } = req.query;

    const startDate = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    // Get daily activity
    const { data: dailyData, error } = await supabase
      .from('daily_activity')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .order('date', { ascending: true });

    if (error) throw error;

    // Calculate metrics
    const metrics = {
      dates: dailyData.map(d => d.date),
      problemsSolved: dailyData.map(d => d.problems_solved),
      timeSpent: dailyData.map(d => d.time_spent),
      averageScores: dailyData.map(d => 
        d.test_count > 0 ? (d.score_sum / d.test_count).toFixed(2) : 0
      ),
      totalProblems: dailyData.reduce((sum, d) => sum + d.problems_solved, 0),
      totalTime: dailyData.reduce((sum, d) => sum + d.time_spent, 0)
    };

    res.json({ metrics });
  } catch (error) {
    console.error('Error fetching performance:', error);
    res.status(500).json({ 
      error: 'Failed to fetch performance data',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get weak areas
 * GET /api/analytics/weak-areas
 */
export const getWeakAreas = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const { data: weakAreas, error } = await supabase
      .from('weak_areas')
      .select(`
        *,
        topics (
          id,
          name,
          description,
          icon
        )
      `)
      .eq('user_id', userId)
      .order('average_score', { ascending: true })
      .limit(10);

    if (error) throw error;

    // Get recommended problems for weak areas
    const recommendations = await Promise.all(
      (weakAreas || []).slice(0, 3).map(async (area) => {
        const { data: questions } = await supabase
          .from('question_topics')
          .select(`
            question_id,
            question_bank (
              id,
              title,
              difficulty
            )
          `)
          .eq('topic_id', area.topic_id)
          .limit(3);

        return {
          topic: area.topics,
          averageScore: area.average_score,
          attempts: area.attempts,
          recommendedQuestions: questions?.map(q => q.question_bank) || []
        };
      })
    );

    res.json({
      weakAreas: weakAreas || [],
      recommendations
    });
  } catch (error) {
    console.error('Error fetching weak areas:', error);
    res.status(500).json({ 
      error: 'Failed to fetch weak areas',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get comparison with peers
 * GET /api/analytics/comparison
 */
export const getPeerComparison = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get user's analytics
    const { data: userAnalytics, error: userError } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (userError && userError.code !== 'PGRST116') {
      throw userError;
    }

    // Get average statistics from all users
    const { data: allUsers, error: allError } = await supabase
      .from('user_analytics')
      .select('total_problems_solved, average_score, current_streak');

    if (allError) throw allError;

    if (!allUsers || allUsers.length === 0) {
      return res.json({
        userStats: userAnalytics || {},
        averageStats: {},
        percentile: 0
      });
    }

    // Calculate averages
    const avgProblems = allUsers.reduce((sum, u) => sum + u.total_problems_solved, 0) / allUsers.length;
    const avgScore = allUsers.reduce((sum, u) => sum + u.average_score, 0) / allUsers.length;
    const avgStreak = allUsers.reduce((sum, u) => sum + u.current_streak, 0) / allUsers.length;

    // Calculate percentile
    const userProblems = userAnalytics?.total_problems_solved || 0;
    const betterThan = allUsers.filter(u => u.total_problems_solved < userProblems).length;
    const percentile = (betterThan / allUsers.length) * 100;

    res.json({
      userStats: userAnalytics || {
        total_problems_solved: 0,
        average_score: 0,
        current_streak: 0
      },
      averageStats: {
        avgProblems: Math.round(avgProblems),
        avgScore: avgScore.toFixed(2),
        avgStreak: Math.round(avgStreak)
      },
      percentile: Math.round(percentile),
      totalUsers: allUsers.length
    });
  } catch (error) {
    console.error('Error fetching peer comparison:', error);
    res.status(500).json({ 
      error: 'Failed to fetch comparison data',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Track user activity
 * POST /api/analytics/track
 */
export const trackActivity = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { activityType, value } = req.body;

    // Update daily activity
    const today = new Date().toISOString().split('T')[0];
    
    const updateData: any = {};
    if (activityType === 'problem_solved') {
      updateData.problems_solved = 1;
    } else if (activityType === 'time_spent') {
      updateData.time_spent = value;
    } else if (activityType === 'test_taken') {
      updateData.tests_taken = 1;
    }

    const { error } = await supabase
      .from('daily_activity')
      .upsert({
        user_id: userId,
        date: today,
        ...updateData
      }, {
        onConflict: 'user_id,date'
      });

    if (error) throw error;

    res.json({ success: true, message: 'Activity tracked' });
  } catch (error) {
    console.error('Error tracking activity:', error);
    res.status(500).json({ 
      error: 'Failed to track activity',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
