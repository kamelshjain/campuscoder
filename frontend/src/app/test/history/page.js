'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';

function TestHistoryContent() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    loadTestHistory();
  }, []);

  const loadTestHistory = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        router.push('/login');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tests/history`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load test history');
      }

      const data = await response.json();
      setTests(data.tests || []);
    } catch (e) {
      console.error('Error loading test history:', e);
      setError(e.message);
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const handleViewResults = (testId) => {
    router.push(`/test/${testId}/results`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading test history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Test History</h1>
              <p className="text-gray-600 mt-2">View all your completed tests and scores</p>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Statistics */}
        {tests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-blue-600">{tests.length}</div>
              <div className="text-gray-600 text-sm">Total Tests</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-green-600">
                {Math.round(tests.reduce((sum, t) => sum + (t.score_percentage || 0), 0) / tests.length)}%
              </div>
              <div className="text-gray-600 text-sm">Average Score</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-purple-600">
                {Math.max(...tests.map(t => t.score_percentage || 0))}%
              </div>
              <div className="text-gray-600 text-sm">Best Score</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl font-bold text-orange-600">
                {tests.reduce((sum, t) => sum + (t.passed_questions || 0), 0)}
              </div>
              <div className="text-gray-600 text-sm">Questions Solved</div>
            </div>
          </div>
        )}

        {/* Test List */}
        {tests.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Test History</h2>
            <p className="text-gray-600 mb-6">
              You haven't completed any tests yet. Start your first test to see your history here!
            </p>
            <button
              onClick={() => router.push('/test/start')}
              className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium"
            >
              Take Your First Test
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {tests.map((test, index) => (
              <div key={test.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          Test #{tests.length - index}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBadge(test.score_percentage || 0)}`}>
                          {test.score_percentage || 0}% Score
                        </span>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 capitalize">
                          {test.difficulty_level || 'medium'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          test.status === 'completed' ? 'bg-green-100 text-green-800' : 
                          test.status === 'expired' ? 'bg-red-100 text-red-800' : 
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {test.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Started:</span> {formatDate(test.started_at)}
                        </div>
                        <div>
                          <span className="font-medium">Questions:</span> {test.passed_questions || 0} / {test.total_questions || 0}
                        </div>
                        <div>
                          <span className="font-medium">Duration:</span> {test.time_taken_minutes || 0} min
                        </div>
                        <div>
                          <span className="font-medium">Finished:</span> {test.finished_at ? formatDate(test.finished_at) : 'N/A'}
                        </div>
                      </div>

                      {/* Performance Badge */}
                      <div className="flex items-center gap-2">
                        {test.score_percentage >= 90 && (
                          <span className="text-sm">🏆 Excellent Performance!</span>
                        )}
                        {test.score_percentage >= 70 && test.score_percentage < 90 && (
                          <span className="text-sm">⭐ Good Job!</span>
                        )}
                        {test.score_percentage >= 50 && test.score_percentage < 70 && (
                          <span className="text-sm">👍 Keep Practicing!</span>
                        )}
                        {test.score_percentage < 50 && (
                          <span className="text-sm">💪 Room for Improvement</span>
                        )}
                      </div>
                    </div>

                    <div className="ml-6">
                      <button
                        onClick={() => handleViewResults(test.id)}
                        className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium whitespace-nowrap"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Take New Test Button */}
        {tests.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/test/start')}
              className="bg-green-600 text-white px-8 py-3 rounded-md hover:bg-green-700 font-medium text-lg"
            >
              Take Another Test
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TestHistoryPage() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <TestHistoryContent />
    </ProtectedRoute>
  );
}