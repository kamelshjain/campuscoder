'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AssignmentStatistics({ detailed = false }) {
  const router = useRouter();
  const [assignments, setAssignments] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedAssignment, setExpandedAssignment] = useState(null);

  useEffect(() => {
    fetchAssignmentsAndStats();
  }, []);

  const fetchAssignmentsAndStats = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');

      // Fetch all assignments
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/assignments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch assignments');
      }

      const assignmentsData = await response.json();
      setAssignments(assignmentsData);

      // Fetch statistics for each assignment
      const statsPromises = assignmentsData.map(async (assignment) => {
        try {
          const statsResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/assignments/${assignment.id}/statistics`,
            {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            }
          );

          if (statsResponse.ok) {
            return { id: assignment.id, data: await statsResponse.json() };
          }
          return { id: assignment.id, data: null };
        } catch (err) {
          return { id: assignment.id, data: null };
        }
      });

      const statsResults = await Promise.all(statsPromises);
      const statsMap = {};
      statsResults.forEach(result => {
        if (result.data) {
          statsMap[result.id] = result.data;
        }
      });
      setStatistics(statsMap);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setError('Failed to load assignment statistics');
    } finally {
      setLoading(false);
    }
  };

  const getSuccessRate = (stats) => {
    if (!stats || stats.total_submissions === 0) return 0;
    return Math.round((stats.submissions_passed / stats.total_submissions) * 100);
  };

  const getStatusColor = (rate) => {
    if (rate >= 80) return 'text-green-600 bg-green-100';
    if (rate >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">No assignments created yet</p>
        <button
          onClick={() => router.push('/instructor/assignments')}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Create First Assignment
        </button>
      </div>
    );
  }

  if (!detailed) {
    // Compact view for overview tab
    return (
      <div className="space-y-3">
        {assignments.slice(0, 5).map((assignment) => {
          const stats = statistics[assignment.id];
          const successRate = getSuccessRate(stats);

          return (
            <div
              key={assignment.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                <p className="text-sm text-gray-600">{assignment.language}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Submissions</p>
                  <p className="text-xl font-bold text-gray-900">
                    {stats?.total_submissions || 0}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Students</p>
                  <p className="text-xl font-bold text-gray-900">
                    {stats?.unique_students || 0}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Success Rate</p>
                  <p className={`text-xl font-bold ${getStatusColor(successRate).split(' ')[0]}`}>
                    {successRate}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        {assignments.length > 5 && (
          <button
            onClick={() => router.push('/instructor/assignments')}
            className="w-full py-2 text-blue-600 hover:text-blue-800 font-medium"
          >
            View All Assignments →
          </button>
        )}
      </div>
    );
  }

  // Detailed view for assignments tab
  return (
    <div className="space-y-4">
      {assignments.map((assignment) => {
        const stats = statistics[assignment.id];
        const successRate = getSuccessRate(stats);
        const isExpanded = expandedAssignment === assignment.id;

        return (
          <div
            key={assignment.id}
            className="border border-gray-200 rounded-lg overflow-hidden"
          >
            <div
              className="p-6 bg-white cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setExpandedAssignment(isExpanded ? null : assignment.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-gray-900">{assignment.title}</h3>
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {assignment.language}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Created: {new Date(assignment.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-xs text-gray-600">Submissions</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.total_submissions || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600">Students</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.unique_students || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600">Success Rate</p>
                    <div className={`px-3 py-1 rounded-full ${getStatusColor(successRate)}`}>
                      <p className="text-xl font-bold">{successRate}%</p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    {isExpanded ? '▲' : '▼'}
                  </button>
                </div>
              </div>
            </div>

            {isExpanded && stats && (
              <div className="px-6 pb-6 bg-gray-50 border-t border-gray-200">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600">Total Submissions</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total_submissions}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600">Passed</p>
                    <p className="text-2xl font-bold text-green-600">{stats.submissions_passed}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600">Failed</p>
                    <p className="text-2xl font-bold text-red-600">{stats.submissions_failed}</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600">Test Cases</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.test_cases_count}</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/assignments/${assignment.id}`);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    View Assignment
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/instructor/plagiarism`);
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors text-sm"
                  >
                    Check Plagiarism
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
