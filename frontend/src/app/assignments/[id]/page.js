'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import SubmissionHistory from '@/components/SubmissionHistory';
import SubmissionResults from '@/components/SubmissionResults';

function AssignmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    if (params.id) {
      fetchAssignment();
    }
  }, [params.id]);

  const fetchAssignment = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`http://localhost:4000/api/assignments/${params.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Assignment not found');
        }
        throw new Error('Failed to fetch assignment');
      }

      const data = await response.json();
      setAssignment(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="max-w-md w-full">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => router.push('/dashboard')}
          className="mb-6 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          ← Back to Assignments
        </button>

        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {assignment.title}
            </h1>
            <span className="px-4 py-2 bg-blue-100 text-blue-800 font-medium rounded-full">
              {assignment.language}
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Problem Description</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            </div>
          </div>

          {assignment.test_cases && assignment.test_cases.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Test Cases</h2>
              <div className="space-y-4">
                {assignment.test_cases.map((testCase, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <h3 className="font-medium text-gray-900 mb-3">
                      Test Case {index + 1}
                      {testCase.description && (
                        <span className="text-gray-600 font-normal ml-2">
                          - {testCase.description}
                        </span>
                      )}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Input:</h4>
                        <pre className="bg-white p-3 rounded border border-gray-300 text-sm overflow-x-auto">
                          {testCase.input}
                        </pre>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Expected Output:</h4>
                        <pre className="bg-white p-3 rounded border border-gray-300 text-sm overflow-x-auto">
                          {testCase.expected_output}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={() => router.push(`/editor?assignment=${assignment.id}`)}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
            >
              Start Coding
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-500">
            <p>Created on {new Date(assignment.created_at).toLocaleString()}</p>
          </div>
        </div>

        {/* Submission History */}
        <div className="mt-6">
          <SubmissionHistory
            assignmentId={assignment.id}
            onViewSubmission={(submission) => setSelectedSubmission(submission)}
          />
        </div>
      </div>

      {/* Submission Results Modal */}
      {selectedSubmission && (
        <SubmissionResults
          submission={selectedSubmission}
          onClose={() => setSelectedSubmission(null)}
        />
      )}
    </div>
  );
}

export default function AssignmentDetail() {
  return (
    <ProtectedRoute>
      <AssignmentDetailPage />
    </ProtectedRoute>
  );
}
