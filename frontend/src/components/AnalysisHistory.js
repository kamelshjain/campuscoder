'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AnalysisHistory() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [limit, setLimit] = useState(10);
  const router = useRouter();

  useEffect(() => {
    fetchAnalyses();
  }, [difficulty, limit]);

  const fetchAnalyses = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ limit: limit.toString() });
      if (difficulty) params.append('difficulty', difficulty);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/analysis/history?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch analyses');
      }

      setAnalyses(data.analyses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-blue-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Analysis History</h1>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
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
              Show
            </label>
            <select
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="5">5 analyses</option>
              <option value="10">10 analyses</option>
              <option value="20">20 analyses</option>
              <option value="50">50 analyses</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="text-gray-600">Loading analyses...</div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="text-red-800 font-medium">Error loading analyses</div>
            <div className="text-red-600 text-sm mt-1">{error}</div>
          </div>
        )}

        {/* Empty State */}
        {!loading && analyses.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-gray-600 mb-4">No analyses found</div>
            <p className="text-sm text-gray-500 mb-4">
              Complete a test and generate AI analysis to see it here
            </p>
            <button
              onClick={() => router.push('/test/start')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700"
            >
              Take a Test
            </button>
          </div>
        )}

        {/* Analysis List */}
        {!loading && analyses.length > 0 && (
          <div className="space-y-4">
            {analyses.map((analysis) => {
              const test = analysis.timed_tests;
              const passedQuestions = test.questions.filter((_, idx) => 
                analysis.question_feedback[idx]?.passed
              ).length;
              const totalQuestions = test.questions.length;

              return (
                <div
                  key={analysis.id}
                  className="border rounded-lg p-5 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/test/${test.id}/results`)}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold text-gray-800 capitalize">
                        {test.difficulty_level} Test
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBg(analysis.overall_score)} ${getScoreColor(analysis.overall_score)}`}>
                        Score: {analysis.overall_score}%
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(analysis.generated_at)}
                    </div>
                  </div>

                  {/* Overall Analysis Preview */}
                  <div className="mb-4">
                    <p className="text-gray-700 text-sm line-clamp-2">
                      {analysis.overall_analysis}
                    </p>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-xs text-gray-600 mb-1">Questions Passed</div>
                      <div className="text-lg font-semibold text-gray-800">
                        {passedQuestions}/{totalQuestions}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-xs text-gray-600 mb-1">Strengths</div>
                      <div className="text-lg font-semibold text-green-600">
                        {analysis.strengths?.length || 0}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-xs text-gray-600 mb-1">Improvements</div>
                      <div className="text-lg font-semibold text-orange-600">
                        {analysis.improvements?.length || 0}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-xs text-gray-600 mb-1">Tips</div>
                      <div className="text-lg font-semibold text-blue-600">
                        {analysis.tips?.length || 0}
                      </div>
                    </div>
                  </div>

                  {/* Key Insights */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    {/* Strengths Preview */}
                    {analysis.strengths && analysis.strengths.length > 0 && (
                      <div>
                        <div className="text-xs font-medium text-gray-700 mb-2 flex items-center">
                          <span className="mr-1">✅</span>
                          Top Strength
                        </div>
                        <div className="text-sm text-gray-600 bg-green-50 rounded p-2">
                          {analysis.strengths[0]}
                        </div>
                      </div>
                    )}

                    {/* Focus Area Preview */}
                    {analysis.recommended_focus && analysis.recommended_focus.length > 0 && (
                      <div>
                        <div className="text-xs font-medium text-gray-700 mb-2 flex items-center">
                          <span className="mr-1">🎯</span>
                          Recommended Focus
                        </div>
                        <div className="text-sm text-gray-600 bg-purple-50 rounded p-2">
                          {analysis.recommended_focus[0]}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/test/${test.id}/results`);
                      }}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Full Analysis →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View Trends Button */}
        {analyses.length > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/test/trends')}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700"
            >
              View Performance Trends
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
