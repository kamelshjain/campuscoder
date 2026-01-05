'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function DiscussionForum({ questionId }) {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewPost, setShowNewPost] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    isSolution: false
  });
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchDiscussions();
  }, [questionId, sortBy]);

  const fetchDiscussions = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `http://localhost:4000/api/discussions/question/${questionId}?sortBy=${sortBy}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDiscussions(data);
      }
    } catch (error) {
      console.error('Error fetching discussions:', error);
    } finally {
      setLoading(false);
    }
  };

  const createDiscussion = async (e) => {
    e.preventDefault();
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch('http://localhost:4000/api/discussions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          questionId,
          ...newPost
        })
      });

      if (response.ok) {
        setNewPost({ title: '', content: '', isSolution: false });
        setShowNewPost(false);
        fetchDiscussions();
      }
    } catch (error) {
      console.error('Error creating discussion:', error);
    }
  };

  const voteDiscussion = async (discussionId, voteType) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      await fetch(`http://localhost:4000/api/discussions/${discussionId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ voteType })
      });

      fetchDiscussions();
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const addComment = async (discussionId) => {
    if (!newComment.trim()) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      await fetch(`http://localhost:4000/api/discussions/${discussionId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ content: newComment })
      });

      setNewComment('');
      // Refresh discussion details
      fetchDiscussionDetails(discussionId);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const fetchDiscussionDetails = async (discussionId) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `http://localhost:4000/api/discussions/${discussionId}`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSelectedDiscussion(data);
      }
    } catch (error) {
      console.error('Error fetching discussion details:', error);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          💬 Discussions
        </h2>
        <button
          onClick={() => setShowNewPost(!showNewPost)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showNewPost ? 'Cancel' : '+ New Discussion'}
        </button>
      </div>

      {/* New Post Form */}
      {showNewPost && (
        <form onSubmit={createDiscussion} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <input
            type="text"
            placeholder="Discussion Title"
            value={newPost.title}
            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
            className="w-full px-4 py-2 mb-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            required
          />
          <textarea
            placeholder="Share your thoughts, approach, or ask a question..."
            value={newPost.content}
            onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
            className="w-full px-4 py-2 mb-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white h-32"
            required
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={newPost.isSolution}
                onChange={(e) => setNewPost({ ...newPost, isSolution: e.target.checked })}
                className="mr-2"
              />
              Mark as solution
            </label>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Post Discussion
            </button>
          </div>
        </form>
      )}

      {/* Sort Options */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setSortBy('recent')}
          className={`px-3 py-1 rounded-lg text-sm ${
            sortBy === 'recent'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Recent
        </button>
        <button
          onClick={() => setSortBy('popular')}
          className={`px-3 py-1 rounded-lg text-sm ${
            sortBy === 'popular'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          Popular
        </button>
      </div>

      {/* Discussions List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : discussions.length === 0 ? (
        <div className="text-center py-8 text-gray-600 dark:text-gray-400">
          No discussions yet. Be the first to start one!
        </div>
      ) : (
        <div className="space-y-4">
          {discussions.map((discussion) => (
            <div
              key={discussion.id}
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              onClick={() => fetchDiscussionDetails(discussion.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {discussion.is_pinned && (
                      <span className="text-yellow-500">📌</span>
                    )}
                    {discussion.is_solution && (
                      <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs rounded">
                        Solution
                      </span>
                    )}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {discussion.title}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                    {discussion.content}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>{discussion.users?.email?.split('@')[0] || 'User'}</span>
                    <span>{new Date(discussion.created_at).toLocaleDateString()}</span>
                    <span>💬 {discussion.discussion_comments?.[0]?.count || 0} comments</span>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1 ml-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      voteDiscussion(discussion.id, 'up');
                    }}
                    className="text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    ▲
                  </button>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {discussion.upvotes - discussion.downvotes}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      voteDiscussion(discussion.id, 'down');
                    }}
                    className="text-gray-500 hover:text-red-600 transition-colors"
                  >
                    ▼
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Discussion Detail Modal */}
      {selectedDiscussion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedDiscussion.title}
                </h2>
                <button
                  onClick={() => setSelectedDiscussion(null)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedDiscussion.content}
                </p>
                <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  By {selectedDiscussion.users?.email?.split('@')[0] || 'User'} • {new Date(selectedDiscussion.created_at).toLocaleString()}
                </div>
              </div>

              {/* Comments */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Comments ({selectedDiscussion.comments?.length || 0})
                </h3>
                
                <div className="space-y-3 mb-4">
                  {selectedDiscussion.comments?.map((comment) => (
                    <div key={comment.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p className="text-gray-700 dark:text-gray-300 text-sm">
                        {comment.content}
                      </p>
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {comment.users?.email?.split('@')[0] || 'User'} • {new Date(comment.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Comment */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={() => addComment(selectedDiscussion.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
