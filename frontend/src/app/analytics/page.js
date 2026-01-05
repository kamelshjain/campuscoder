'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import ThemeToggle from '@/components/ThemeToggle';

function AnalyticsDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/analytics/dashboard`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setAnalytics(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const stats = analytics?.analytics || {};
  const weakAreas = analytics?.weakAreas || [];
  const topicProgress = analytics?.topicProgress || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mr-4"
              >
                ← Back
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
            </div>
            <div className="flex items-center">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {stats.total_problems_solved || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Problems Solved</div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="text-3xl mb-2">🎯</div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {stats.average_score || 0}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Average Score</div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="text-3xl mb-2">🔥</div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {stats.current_streak || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Day Streak</div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
              {stats.total_tests_taken || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Tests Taken</div>
          </div>
        </div>

        {/* Difficulty Breakdown */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Problems by Difficulty</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                {stats.easy_solved || 0}
              </div>
              <div className="text-sm text-green-700 dark:text-green-300 font-medium">Easy</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                {stats.medium_solved || 0}
              </div>
              <div className="text-sm text-yellow-700 dark:text-yellow-300 font-medium">Medium</div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                {stats.hard_solved || 0}
              </div>
              <div className="text-sm text-red-700 dark:text-red-300 font-medium">Hard</div>
            </div>
          </div>
        </div>

        {/* Weak Areas */}
        {weakAreas.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Areas to Improve</h2>
            <div className="space-y-3">
              {weakAreas.map((area) => (
                <div
                  key={area.topic_id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{area.topics?.icon}</span>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {area.topics?.name}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {area.attempts} attempts • {area.average_score}% avg score
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/practice/topics/${area.topic_id}`)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                  >
                    Practice
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Topic Progress */}
        {topicProgress.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Topic Progress</h2>
            <div className="space-y-4">
              {topicProgress.map((progress) => {
                const percentage = progress.total_problems > 0
                  ? (progress.problems_solved / progress.total_problems) * 100
                  : 0;

                return (
                  <div key={progress.topic_id}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{progress.topics?.icon}</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {progress.topics?.name}
                        </span>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {progress.problems_solved}/{progress.total_problems}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ProtectedRoute>
      <AnalyticsDashboardPage />
    </ProtectedRoute>
  );
}
