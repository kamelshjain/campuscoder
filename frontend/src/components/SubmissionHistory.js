'use client';

import { useState, useEffect } from 'react';

export default function SubmissionHistory({ assignmentId, onViewSubmission }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (assignmentId) {
      fetchSubmissions();
    }
  }, [assignmentId]);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/submissions/assignment/${assignmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch submissions');
      }

      const data = await response.json();
      setSubmissions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Submissions</h2>
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Submissions</h2>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Submissions</h2>
        <p className="text-gray-600 text-center py-8">
          No submissions yet. Submit your code to see results here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Your Submissions ({submissions.length})
      </h2>
      
      <div className="space-y-3">
        {submissions.map((submission) => {
          const testResults = submission.test_results || [];
          const passedTests = testResults.filter(t => t.passed).length;
          const totalTests = testResults.length;
          const allPassed = passedTests === totalTests && totalTests > 0;

          return (
            <div
              key={submission.id}
              className={`border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
                allPassed ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50'
              }`}
              onClick={() => onViewSubmission && onViewSubmission(submission)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        allPassed
                          ? 'bg-green-200 text-green-800'
                          : 'bg-yellow-200 text-yellow-800'
                      }`}
                    >
                      {passedTests} / {totalTests} Tests Passed
                    </span>
                    <span className="text-sm text-gray-600">
                      {new Date(submission.submitted_at).toLocaleString()}
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        allPassed ? 'bg-green-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${totalTests > 0 ? (passedTests / totalTests) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {allPassed && (
                  <div className="ml-4 text-green-600 text-2xl">
                    ✓
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
