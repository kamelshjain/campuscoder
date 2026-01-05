'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function DailyChallenge() {
  const router = useRouter();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDailyChallenge();
  }, []);

  const fetchDailyChallenge = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        'http://localhost:4000/api/gamification/daily-challenge',
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setChallenge(data);
      }
    } catch (error) {
      console.error('Error fetching daily challenge:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200';
      case 'hard':
        return 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    }
  };

  const startChallenge = () => {
    if (challenge?.question_bank?.id) {
      router.push(`/practice/${challenge.question_bank.id}`);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <p className="text-gray-600 dark:text-gray-400">
          No daily challenge available at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🎯</span>
          <div>
            <h3 className="text-xl font-bold">Daily Challenge</h3>
            <p className="text-sm text-blue-100">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">+{challenge.bonus_points}</div>
          <div className="text-sm text-blue-100">Bonus Points</div>
        </div>
      </div>

      {/* Challenge Info */}
      {challenge.question_bank && (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
          <div className="flex items-start justify-between mb-2">
            <h4 className="text-lg font-semibold">
              {challenge.question_bank.title}
            </h4>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(challenge.question_bank.difficulty)}`}>
              {challenge.question_bank.difficulty}
            </span>
          </div>
          <p className="text-sm text-blue-100 line-clamp-2">
            {challenge.question_bank.description}
          </p>
          {challenge.question_bank.topic && (
            <div className="mt-2">
              <span className="inline-block px-2 py-1 bg-white/20 rounded text-xs">
                {challenge.question_bank.topic}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Status */}
      {challenge.completed ? (
        <div className="bg-green-500/20 border border-green-400 rounded-lg p-4 text-center">
          <div className="text-2xl mb-2">✅</div>
          <div className="font-semibold">Challenge Completed!</div>
          <div className="text-sm text-green-100">
            Completed on {new Date(challenge.completed_at).toLocaleString()}
          </div>
        </div>
      ) : (
        <button
          onClick={startChallenge}
          className="w-full bg-white text-blue-600 font-semibold py-3 rounded-lg hover:bg-blue-50 transition-colors"
        >
          Start Challenge →
        </button>
      )}

      {/* Timer */}
      <div className="mt-4 text-center text-sm text-blue-100">
        ⏰ Resets in {24 - new Date().getHours()} hours
      </div>
    </div>
  );
}
