import { Request, Response } from 'express';
import { supabase } from '../lib/supabase';

// Get all discussions for a question
export const getDiscussions = async (req: Request, res: Response) => {
  try {
    const { questionId } = req.params;
    const { sortBy = 'recent' } = req.query;

    let query = supabase
      .from('discussions')
      .select(`
        *,
        users (
          id,
          email
        ),
        discussion_comments (count)
      `)
      .eq('question_id', questionId);

    // Sort options
    if (sortBy === 'popular') {
      query = query.order('upvotes', { ascending: false });
    } else if (sortBy === 'recent') {
      query = query.order('created_at', { ascending: false });
    }

    // Pinned posts first
    query = query.order('is_pinned', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Error fetching discussions:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get single discussion with comments
export const getDiscussion = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const { data: discussion, error: discussionError } = await supabase
      .from('discussions')
      .select(`
        *,
        users (
          id,
          email
        )
      `)
      .eq('id', id)
      .single();

    if (discussionError) throw discussionError;

    // Get comments
    const { data: comments, error: commentsError } = await supabase
      .from('discussion_comments')
      .select(`
        *,
        users (
          id,
          email
        )
      `)
      .eq('discussion_id', id)
      .order('created_at', { ascending: true });

    if (commentsError) throw commentsError;

    res.json({
      ...discussion,
      comments
    });
  } catch (error: any) {
    console.error('Error fetching discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create new discussion
export const createDiscussion = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { questionId, title, content, isSolution } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!title || !content || !questionId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data, error } = await supabase
      .from('discussions')
      .insert({
        question_id: questionId,
        user_id: userId,
        title,
        content,
        is_solution: isSolution || false
      })
      .select(`
        *,
        users (
          id,
          email
        )
      `)
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    console.error('Error creating discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update discussion
export const updateDiscussion = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { title, content, isSolution } = req.body;

    // Check ownership
    const { data: existing } = await supabase
      .from('discussions')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || existing.user_id !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { data, error } = await supabase
      .from('discussions')
      .update({
        title,
        content,
        is_solution: isSolution,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Error updating discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete discussion
export const deleteDiscussion = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    const { id } = req.params;

    // Check ownership or instructor role
    const { data: existing } = await supabase
      .from('discussions')
      .select('user_id')
      .eq('id', id)
      .single();

    if (!existing || (existing.user_id !== userId && userRole !== 'instructor' && userRole !== 'admin')) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { error } = await supabase
      .from('discussions')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Vote on discussion
export const voteDiscussion = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { voteType } = req.body; // 'up' or 'down'

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!['up', 'down'].includes(voteType)) {
      return res.status(400).json({ error: 'Invalid vote type' });
    }

    // Check if user already voted
    const { data: existingVote } = await supabase
      .from('discussion_votes')
      .select('*')
      .eq('user_id', userId)
      .eq('discussion_id', id)
      .single();

    if (existingVote) {
      if (existingVote.vote_type === voteType) {
        // Remove vote if clicking same button
        await supabase
          .from('discussion_votes')
          .delete()
          .eq('user_id', userId)
          .eq('discussion_id', id);

        return res.json({ success: true, action: 'removed' });
      } else {
        // Change vote
        await supabase
          .from('discussion_votes')
          .update({ vote_type: voteType })
          .eq('user_id', userId)
          .eq('discussion_id', id);

        return res.json({ success: true, action: 'changed' });
      }
    } else {
      // New vote
      await supabase
        .from('discussion_votes')
        .insert({
          user_id: userId,
          discussion_id: id,
          vote_type: voteType
        });

      // Award points to discussion author for upvotes
      if (voteType === 'up') {
        const { data: discussion } = await supabase
          .from('discussions')
          .select('user_id')
          .eq('id', id)
          .single();

        if (discussion) {
          const { awardPoints } = await import('./gamificationController');
          await awardPoints(discussion.user_id, 5, 'Discussion Upvote', id);
        }
      }

      return res.json({ success: true, action: 'added' });
    }
  } catch (error: any) {
    console.error('Error voting on discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Add comment to discussion
export const addComment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { content } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const { data, error } = await supabase
      .from('discussion_comments')
      .insert({
        discussion_id: id,
        user_id: userId,
        content
      })
      .select(`
        *,
        users (
          id,
          email
        )
      `)
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: error.message });
  }
};

// Vote on comment
export const voteComment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { commentId } = req.params;
    const { voteType } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user already voted
    const { data: existingVote } = await supabase
      .from('comment_votes')
      .select('*')
      .eq('user_id', userId)
      .eq('comment_id', commentId)
      .single();

    if (existingVote) {
      if (existingVote.vote_type === voteType) {
        // Remove vote
        await supabase
          .from('comment_votes')
          .delete()
          .eq('user_id', userId)
          .eq('comment_id', commentId);

        return res.json({ success: true, action: 'removed' });
      } else {
        // Change vote
        await supabase
          .from('comment_votes')
          .update({ vote_type: voteType })
          .eq('user_id', userId)
          .eq('comment_id', commentId);

        return res.json({ success: true, action: 'changed' });
      }
    } else {
      // New vote
      await supabase
        .from('comment_votes')
        .insert({
          user_id: userId,
          comment_id: commentId,
          vote_type: voteType
        });

      return res.json({ success: true, action: 'added' });
    }
  } catch (error: any) {
    console.error('Error voting on comment:', error);
    res.status(500).json({ error: error.message });
  }
};

// Pin discussion (instructor only)
export const pinDiscussion = async (req: Request, res: Response) => {
  try {
    const userRole = req.user?.role;
    const { id } = req.params;
    const { pinned } = req.body;

    if (userRole !== 'instructor' && userRole !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { data, error } = await supabase
      .from('discussions')
      .update({ is_pinned: pinned })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Error pinning discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

// Report discussion
export const reportDiscussion = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { reason } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!reason) {
      return res.status(400).json({ error: 'Reason is required' });
    }

    const { data, error } = await supabase
      .from('discussion_reports')
      .insert({
        discussion_id: id,
        user_id: userId,
        reason
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    console.error('Error reporting discussion:', error);
    res.status(500).json({ error: error.message });
  }
};

export default {
  getDiscussions,
  getDiscussion,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  voteDiscussion,
  addComment,
  voteComment,
  pinDiscussion,
  reportDiscussion
};
