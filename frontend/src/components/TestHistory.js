'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TestHistory() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    difficulty: '',
    status: ''
  });
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
    hasMore: false
  });
  const router = useRouter();

  useEffect(() => {
    fetchHistory();
  }, [filters, pagination.offset]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        limit: pagination.limit.toString(),
        offset: pagination.offset.toString()
      });

      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      if (filters.status) params.append('status', filters.status);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/history?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch history');
      }

      setTests(data.tests);
      setPagination(prev => ({
        ...prev,
        total: data.pagination.total,
        hasMore: data.pagination.hasMore
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, offset: 0 }));
  };

  const handleLoadMore = () => {
    setPagination(prev => ({
      ...prev,
      offset: prev.offset + prev.limit
    }));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getStatusBadge = (status) => {
    const badges = {
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
      expired: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Expired' },
      active: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Active' }
    };
    const badge = badges[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-blue-600';
    if (percentage >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Test History</h1>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              value={filters.difficulty}
              onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="expired">Expired</option>
              <option value="active">Active</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setFilters({ difficulty: '', status: '' });
                setPagination(prev => ({ ...prev, offset: 0 }));
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && tests.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-600">Loading test history...</div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="text-red-800 font-medium">Error loading history</div>
            <div className="text-red-600 text-sm mt-1">{error}</div>
          </div>
        )}

        {/* Empty State */}
        {!loading && tests.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-gray-600 mb-4">No tests found</div>
            <button
              onClick={() => router.push('/test/start')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700"
            >
              Take Your First Test
            </button>
          </div>
        )}

        {/* Test List */}
        {tests.length > 0 && (
          <div className="space-y-4">
            {tests.map((test) => (
              <div
                key={test.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => router.push(`/test/${test.id}/results`)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold text-gray-800 capitalize">
                      {test.difficulty_level} Test
                    </span>
                    {getStatusBadge(test.status)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDate(test.started_at)}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-gray-600 mb-1">Score</div>
                    <div className={`text-lg font-semibold ${getScoreColor(test.score_percentage)}`}>
                      {test.passed_questions}/{test.total_questions}
                      <span className="text-sm ml-1">({test.score_percentage}%)</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-600 mb-1">Time Taken</div>
                    <div className="text-lg font-semibold text-gray-800">
                      {formatTime(test.time_taken_minutes)}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-600 mb-1">Questions</div>
                    <div className="text-lg font-semibold text-gray-800">
                      {test.total_questions}
                    </div>
                  </div>

                  <div className="flex items-end justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/test/${test.id}/results`);
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Results →
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        test.score_percentage >= 80
                          ? 'bg-green-600'
                          : test.score_percentage >= 60
                          ? 'bg-blue-600'
                          : test.score_percentage >= 40
                          ? 'bg-yellow-600'
                          : 'bg-red-600'
                      }`}
                      style={{ width: `${test.score_percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More */}
        {pagination.hasMore && (
          <div className="mt-6 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              {loading ? 'Loading...' : 'Load More'}
            </button>
          </div>
        )}

        {/* Pagination Info */}
        {tests.length > 0 && (
          <div className="mt-4 text-sm text-gray-600 text-center">
            Showing {pagination.offset + 1} - {Math.min(pagination.offset + tests.length, pagination.total)} of {pagination.total} tests
          </div>
        )}
      </div>
    </div>
  );
}
