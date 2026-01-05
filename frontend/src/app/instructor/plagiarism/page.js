'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import PlagiarismMatrix from '@/components/PlagiarismMatrix';

function PlagiarismDetectionPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  // Fetch assignments on mount
  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/assignments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch assignments');
      }

      const data = await response.json();
      setAssignments(data);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setError('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const analyzePlagiarism = async () => {
    if (!selectedAssignment) {
      setError('Please select an assignment');
      return;
    }

    try {
      setAnalyzing(true);
      setError('');
      setResults(null);

      const token = localStorage.getItem('token');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/plagiarism/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          assignment_id: selectedAssignment
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Failed to analyze plagiarism');
      }

      setResults(data);
    } catch (err) {
      console.error('Error analyzing plagiarism:', err);
      setError(err.message || 'Failed to analyze plagiarism');
    } finally {
      setAnalyzing(false);
    }
  };

  const loadExistingResults = async () => {
    if (!selectedAssignment) {
      setError('Please select an assignment');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResults(null);

      const token = localStorage.getItem('token');
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/plagiarism/results/${selectedAssignment}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          setError('No plagiarism analysis found for this assignment. Run a new analysis.');
        } else {
          throw new Error(data.details || data.error || 'Failed to load results');
        }
        return;
      }

      setResults(data);
    } catch (err) {
      console.error('Error loading results:', err);
      setError(err.message || 'Failed to load plagiarism results');
    } finally {
      setLoading(false);
    }
  };

  const selectedAssignmentData = assignments.find(a => a.id === selectedAssignment);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Plagiarism Detection</h1>
          <p className="text-gray-600">Analyze student submissions for code similarity</p>
        </div>

        <div className="mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Assignment Selection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Assignment</h2>
          
          {loading && !analyzing ? (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading assignments...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <select
                value={selectedAssignment}
                onChange={(e) => {
                  setSelectedAssignment(e.target.value);
                  setResults(null);
                  setError('');
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={analyzing}
              >
                <option value="">-- Select an assignment --</option>
                {assignments.map(assignment => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title} ({assignment.language})
                  </option>
                ))}
              </select>

              {selectedAssignment && (
                <div className="flex gap-4">
                  <button
                    onClick={analyzePlagiarism}
                    disabled={analyzing || loading}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {analyzing ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Analyzing...
                      </span>
                    ) : (
                      'Run New Analysis'
                    )}
                  </button>
                  <button
                    onClick={loadExistingResults}
                    disabled={analyzing || loading}
                    className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    Load Previous Results
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="font-semibold text-red-900">Error</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Analysis Results</h2>
              {selectedAssignmentData && (
                <p className="text-gray-600">
                  Assignment: <span className="font-medium">{selectedAssignmentData.title}</span>
                </p>
              )}
              <p className="text-sm text-gray-500">
                Analyzed: {new Date(results.analyzed_at).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">
                Total Students: {results.total_students} | Total Comparisons: {results.total_comparisons}
              </p>
            </div>

            <PlagiarismMatrix 
              comparisons={results.comparisons}
              students={results.total_students}
            />
          </div>
        )}

        {/* Instructions */}
        {!results && !error && selectedAssignment && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">How to use</h3>
            <ul className="list-disc list-inside space-y-1 text-blue-800">
              <li>Click "Run New Analysis" to analyze all submitted code for the selected assignment</li>
              <li>Click "Load Previous Results" to view the most recent analysis</li>
              <li>The analysis compares code similarity between all student submissions</li>
              <li>High similarity percentages may indicate potential plagiarism</li>
              <li>Results are color-coded: Red (high), Orange (medium-high), Yellow (medium), Green (low)</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PlagiarismDetection() {
  return (
    <ProtectedRoute>
      <PlagiarismDetectionPage />
    </ProtectedRoute>
  );
}
