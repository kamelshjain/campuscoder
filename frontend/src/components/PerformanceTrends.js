'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PerformanceTrends() {
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchTrends();
  }, []);

  const fetchTrends = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/analysis/trends`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch trends');
      }

      setTrends(data.trends);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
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
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-blue-600';
    if (score >= 40) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'improving') return '📈';
    if (trend === 'declining') return '📉';
    return '➡️';
  };

  const getTrendColor = (trend) => {
    if (trend === 'improving') return 'text-green-600';
    if (trend === 'declining') return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="text-xl text-gray-600">Loading trends...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="text-red-800 font-medium">Error loading trends</div>
        <div className="text-red-600 text-sm mt-1">{error}</div>
      </div>
    );
  }

  if (!trends || trends.totalTests === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-6xl mb-4">📊</div>
        <h2 className="text-2xl font-bold mb-2 text-gray-800">No Performance Data Yet</h2>
        <p className="text-gray-600 mb-6">
          Complete tests and generate AI analyses to see your performance trends
        </p>
        <button
          onClick={() => router.push('/test/start')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700"
        >
          Take Your First Test
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-2 text-gray-800">Performance Trends</h1>
        <p className="text-gray-600">Track your progress and identify areas for improvement</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-sm text-gray-600 mb-1">Total Tests</div>
          <div className="text-3xl font-bold text-gray-800">{trends.totalTests}</div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-sm text-gray-600 mb-1">Average Score</div>
          <div className={`text-3xl font-bold ${getScoreColor(trends.averageScore)}`}>
            {trends.averageScore}%
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-sm text-gray-600 mb-1">Improvement</div>
          <div className={`text-3xl font-bold ${trends.improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trends.improvement >= 0 ? '+' : ''}{trends.improvement}%
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-sm text-gray-600 mb-1">Consistency</div>
          <div className="text-3xl font-bold text-purple-600">{trends.consistencyScore}%</div>
        </div>
      </div>

      {/* Score Progress Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Score Progress</h2>
        <div className="relative h-64">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-500 pr-2">
            <span>100%</span>
            <span>75%</span>
            <span>50%</span>
            <span>25%</span>
            <span>0%</span>
          </div>

          {/* Chart area */}
          <div className="ml-8 h-full relative border-l border-b border-gray-300">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="border-t border-gray-200"></div>
              ))}
            </div>

            {/* Data points and line */}
            {trends.scoreHistory.length > 0 && (
              <svg className="absolute inset-0 w-full h-full">
                {/* Line */}
                <polyline
                  points={trends.scoreHistory.map((point, idx) => {
                    const x = (idx / (trends.scoreHistory.length - 1)) * 100;
                    const y = 100 - point.score;
                    return `${x}%,${y}%`;
                  }).join(' ')}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  className="drop-shadow-sm"
                />

                {/* Points */}
                {trends.scoreHistory.map((point, idx) => {
                  const x = (idx / (trends.scoreHistory.length - 1)) * 100;
                  const y = 100 - point.score;
                  return (
                    <circle
                      key={idx}
                      cx={`${x}%`}
                      cy={`${y}%`}
                      r="4"
                      fill="#3B82F6"
                      className="cursor-pointer hover:r-6 transition-all"
                      onClick={() => router.push(`/test/${point.testId}/results`)}
                    >
                      <title>{`${formatDate(point.date)}: ${point.score}% (${point.difficulty})`}</title>
                    </circle>
                  );
                })}
              </svg>
            )}
          </div>

          {/* X-axis labels */}
          <div className="ml-8 mt-2 flex justify-between text-xs text-gray-500">
            {trends.scoreHistory.length > 0 && (
              <>
                <span>{formatDate(trends.scoreHistory[0].date)}</span>
                {trends.scoreHistory.length > 1 && (
                  <span>{formatDate(trends.scoreHistory[trends.scoreHistory.length - 1].date)}</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Skill Development */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Skill Development</h2>
        <div className="space-y-4">
          {trends.skillProgress.map((skill) => (
            <div key={skill.skill}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{skill.skill}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">{skill.current}%</span>
                  {skill.change !== 0 && (
                    <span className={`text-xs font-medium ${skill.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {skill.change > 0 ? '+' : ''}{skill.change}%
                    </span>
                  )}
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                {/* Previous level (lighter) */}
                {skill.previous > 0 && (
                  <div
                    className="absolute h-3 bg-gray-400 rounded-full transition-all duration-500"
                    style={{ width: `${skill.previous}%` }}
                  ></div>
                )}
                {/* Current level */}
                <div
                  className={`absolute h-3 rounded-full transition-all duration-500 ${
                    skill.current >= 80 ? 'bg-green-600' :
                    skill.current >= 60 ? 'bg-blue-600' :
                    skill.current >= 40 ? 'bg-yellow-600' : 'bg-red-600'
                  }`}
                  style={{ width: `${skill.current}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Performance & Difficulty Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Performance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Recent Performance</h2>
          <div className="text-center mb-4">
            <div className="text-5xl mb-2">{getTrendIcon(trends.recentPerformance.trend)}</div>
            <div className={`text-3xl font-bold mb-1 ${getScoreColor(trends.recentPerformance.last5Tests)}`}>
              {trends.recentPerformance.last5Tests}%
            </div>
            <div className={`text-sm font-medium ${getTrendColor(trends.recentPerformance.trend)}`}>
              {trends.recentPerformance.trend.charAt(0).toUpperCase() + trends.recentPerformance.trend.slice(1)}
            </div>
          </div>
          <p className="text-sm text-gray-600 text-center">
            Average of last 5 tests
          </p>
        </div>

        {/* Difficulty Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">By Difficulty</h2>
          <div className="space-y-3">
            {Object.entries(trends.difficultyBreakdown).map(([level, data]) => (
              <div key={level} className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <span className="text-sm font-medium text-gray-700 capitalize w-16">{level}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className={getScoreBg(data.avgScore)}
                      style={{ width: `${data.avgScore}%` }}
                      className={`h-2 rounded-full ${getScoreBg(data.avgScore)}`}
                    ></div>
                  </div>
                </div>
                <div className="text-sm text-gray-600 ml-3">
                  {data.avgScore}% ({data.count} tests)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Improved Areas */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
          <span className="mr-2">💪</span>
          Most Improved Areas
        </h2>
        {trends.mostImprovedAreas.length > 0 ? (
          <ul className="space-y-2">
            {trends.mostImprovedAreas.map((area, index) => (
              <li key={index} className="flex items-start">
                <span className="text-green-600 mr-2 mt-1">✓</span>
                <span className="text-gray-700">{area}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">Complete more tests to see your improvements</p>
        )}
      </div>

      {/* Recommended Focus */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-purple-900 flex items-center">
          <span className="mr-2">🎯</span>
          Recommended Focus Areas
        </h2>
        {trends.recommendedFocus.length > 0 ? (
          <ul className="space-y-2">
            {trends.recommendedFocus.map((focus, index) => (
              <li key={index} className="flex items-start">
                <span className="text-purple-600 mr-2 mt-1">→</span>
                <span className="text-purple-900">{focus}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-purple-800">Keep taking tests to get personalized recommendations</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-4 justify-center">
        <button
          onClick={() => router.push('/test/start')}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
        >
          Take Another Test
        </button>
        <button
          onClick={() => router.push('/test/history')}
          className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300"
        >
          View Test History
        </button>
      </div>
    </div>
  );
}
