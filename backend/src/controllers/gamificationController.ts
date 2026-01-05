import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

// Get user profile with points, level, and badges
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user points and level
    const { data: pointsData, error: pointsError } = await supabase
      .from('user_points')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (pointsError) throw pointsError;

    // Get user badges
    const { data: badgesData, error: badgesError } = await supabase
      .from('user_badges')
      .select(`
        earned_at,
        badges (
          id,
          name,
          description,
          icon,
          points,
          rarity
        )
      `)
      .eq('user_id', userId);

    if (badgesError) throw badgesError;

    // Get user analytics
    const { data: analyticsData } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', userId)
      .single();

    res.json({
      points: pointsData,
      badges: badgesData,
      analytics: analyticsData
    });
  } catch (error: any) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get leaderboard
export const getLeaderboard = async (req: Request, res: Response) => {
  try {
    const { period = 'all-time', limit = 100 } = req.query;

    const { data, error } = await supabase
      .from('leaderboard')
      .select(`
        rank,
        points,
        problems_solved,
        users (
          id,
          email
        ),
        user_points (
          level,
          current_streak
        )
      `)
      .eq('period', period)
      .order('rank', { ascending: true })
      .limit(Number(limit));

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get all available badges
export const getAllBadges = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    // Get all badges
    const { data: allBadges, error: badgesError } = await supabase
      .from('badges')
      .select('*')
      .order('points', { ascending: true });

    if (badgesError) throw badgesError;

    // Get user's earned badges
    const { data: earnedBadges } = await supabase
      .from('user_badges')
      .select('badge_id, earned_at')
      .eq('user_id', userId);

    const earnedBadgeIds = new Set(earnedBadges?.map(b => b.badge_id) || []);

    const badgesWithStatus = allBadges?.map(badge => ({
      ...badge,
      earned: earnedBadgeIds.has(badge.id),
      earned_at: earnedBadges?.find(b => b.badge_id === badge.id)?.earned_at
    }));

    res.json(badgesWithStatus);
  } catch (error: any) {
    console.error('Error fetching badges:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get daily challenge
export const getDailyChallenge = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const today = new Date().toISOString().split('T')[0];

    // Get today's challenge
    const { data: challenge, error: challengeError } = await supabase
      .from('daily_challenges')
      .select(`
        *,
        question_bank (
          id,
          title,
          description,
          difficulty,
          topic
        )
      `)
      .eq('date', today)
      .single();

    if (challengeError && challengeError.code !== 'PGRST116') {
      throw challengeError;
    }

    // If no challenge exists, create one
    if (!challenge) {
      // Select a random question
      const { data: randomQuestion } = await supabase
        .from('question_bank')
        .select('id')
        .order('RANDOM()')
        .limit(1)
        .single();

      if (randomQuestion) {
        const { data: newChallenge, error: createError } = await supabase
          .from('daily_challenges')
          .insert({
            date: today,
            question_id: randomQuestion.id,
            bonus_points: 50
          })
          .select(`
            *,
            question_bank (
              id,
              title,
              description,
              difficulty,
              topic
            )
          `)
          .single();

        if (createError) throw createError;

        return res.json({
          ...newChallenge,
          completed: false
        });
      }
    }

    // Check if user completed the challenge
    const { data: userChallenge } = await supabase
      .from('user_challenges')
      .select('completed, completed_at')
      .eq('user_id', userId)
      .eq('challenge_id', challenge.id)
      .single();

    res.json({
      ...challenge,
      completed: userChallenge?.completed || false,
      completed_at: userChallenge?.completed_at
    });
  } catch (error: any) {
    console.error('Error fetching daily challenge:', error);
    res.status(500).json({ error: error.message });
  }
};

// Complete daily challenge
export const completeChallenge = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { challengeId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if challenge exists
    const { data: challenge, error: challengeError } = await supabase
      .from('daily_challenges')
      .select('*')
      .eq('id', challengeId)
      .single();

    if (challengeError) throw challengeError;

    // Check if already completed
    const { data: existing } = await supabase
      .from('user_challenges')
      .select('*')
      .eq('user_id', userId)
      .eq('challenge_id', challengeId)
      .single();

    if (existing?.completed) {
      return res.status(400).json({ error: 'Challenge already completed' });
    }

    // Mark as completed
    const { error: completeError } = await supabase
      .from('user_challenges')
      .upsert({
        user_id: userId,
        challenge_id: challengeId,
        completed: true,
        completed_at: new Date().toISOString()
      });

    if (completeError) throw completeError;

    // Award bonus points
    await awardPoints(userId, challenge.bonus_points, 'Daily Challenge Completed', challengeId);

    res.json({ 
      success: true, 
      points_earned: challenge.bonus_points 
    });
  } catch (error: any) {
    console.error('Error completing challenge:', error);
    res.status(500).json({ error: error.message });
  }
};

// Award points to user
export const awardPoints = async (
  userId: string, 
  points: number, 
  reason: string, 
  referenceId?: string
) => {
  try {
    // Add points to user_points
    const { data: currentPoints } = await supabase
      .from('user_points')
      .select('total_points')
      .eq('user_id', userId)
      .single();

    const newTotal = (currentPoints?.total_points || 0) + points;

    await supabase
      .from('user_points')
      .upsert({
        user_id: userId,
        total_points: newTotal,
        last_activity_date: new Date().toISOString().split('T')[0]
      });

    // Record transaction
    await supabase
      .from('point_transactions')
      .insert({
        user_id: userId,
        points,
        reason,
        reference_id: referenceId,
        reference_type: reason.includes('Problem') ? 'problem' : 'challenge'
      });

    // Check for badge achievements
    await checkBadgeAchievements(userId);

    // Update leaderboard
    await updateLeaderboard(userId);

    return { success: true, new_total: newTotal };
  } catch (error) {
    console.error('Error awarding points:', error);
    throw error;
  }
};

// Check and award badges
const checkBadgeAchievements = async (userId: string) => {
  try {
    // Get user stats
    const { data: analytics } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', userId)
      .single();

    const { data: points } = await supabase
      .from('user_points')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!analytics || !points) return;

    // Get all badges and check criteria
    const { data: badges } = await supabase
      .from('badges')
      .select('*');

    const { data: earnedBadges } = await supabase
      .from('user_badges')
      .select('badge_id')
      .eq('user_id', userId);

    const earnedBadgeIds = new Set(earnedBadges?.map(b => b.badge_id) || []);

    for (const badge of badges || []) {
      if (earnedBadgeIds.has(badge.id)) continue;

      const criteria = badge.criteria as any;
      let shouldAward = false;

      // Check various criteria
      if (criteria.problems_solved && analytics.total_problems_solved >= criteria.problems_solved) {
        shouldAward = true;
      }
      if (criteria.streak && points.current_streak >= criteria.streak) {
        shouldAward = true;
      }
      if (criteria.easy_solved && analytics.easy_solved >= criteria.easy_solved) {
        shouldAward = true;
      }
      if (criteria.medium_solved && analytics.medium_solved >= criteria.medium_solved) {
        shouldAward = true;
      }
      if (criteria.hard_solved && analytics.hard_solved >= criteria.hard_solved) {
        shouldAward = true;
      }

      if (shouldAward) {
        await supabase
          .from('user_badges')
          .insert({
            user_id: userId,
            badge_id: badge.id
          });

        // Award badge points
        if (badge.points > 0) {
          await awardPoints(userId, badge.points, `Badge Earned: ${badge.name}`, badge.id);
        }
      }
    }
  } catch (error) {
    console.error('Error checking badge achievements:', error);
  }
};

// Update leaderboard rankings
const updateLeaderboard = async (userId: string) => {
  try {
    const { data: points } = await supabase
      .from('user_points')
      .select('total_points')
      .eq('user_id', userId)
      .single();

    const { data: analytics } = await supabase
      .from('user_analytics')
      .select('total_problems_solved')
      .eq('user_id', userId)
      .single();

    if (!points) return;

    // Update all-time leaderboard
    await supabase
      .from('leaderboard')
      .upsert({
        user_id: userId,
        period: 'all-time',
        points: points.total_points,
        problems_solved: analytics?.total_problems_solved || 0,
        rank: 0 // Will be calculated by a scheduled job
      });

    // Similar updates for daily, weekly, monthly
    // (Simplified for now - would need more complex logic for time periods)
  } catch (error) {
    console.error('Error updating leaderboard:', error);
  }
};

// Get user's recent point transactions
export const getPointHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { limit = 50 } = req.query;

    const { data, error } = await supabase
      .from('point_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Error fetching point history:', error);
    res.status(500).json({ error: error.message });
  }
};

export default {
  getUserProfile,
  getLeaderboard,
  getAllBadges,
  getDailyChallenge,
  completeChallenge,
  awardPoints,
  getPointHistory
};
