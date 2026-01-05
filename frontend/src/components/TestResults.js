'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AIAnalysisPanel from './AIAnalysisPanel';
import QuestionAnalysisModal from './QuestionAnalysisModal';

export default function TestResults({ testId }) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [analysisModal, setAnalysisModal] = useState(null);
  const router = useRouter();

  useEffect(() => {
    fetchResults();
  }, [testId]);

  const getAuthToken = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) {
      router.push('/login');
      return null;
    }
    return session.access_token;
  };

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError('');

      const token = await getAuthToken();
      if (!token) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/results`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch results');
      }

      setResults(data.results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
      completed: 'bg-green-100 text-green-800',
      expired: 'bg-orange-100 text-orange-800',
      active: 'bg-blue-100 text-blue-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="text-xl text-gray-600">Loading results...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="text-red-800 font-medium">Error loading results</div>
        <div className="text-red-600 text-sm mt-1">{error}</div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <div className="text-gray-600">No results found</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Test Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800">Test Results</h1>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(results.status)}`}>
            {results.status.charAt(0).toUpperCase() + results.status.slice(1)}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Difficulty</div>
            <div className="text-lg font-semibold text-gray-800 capitalize">
              {results.difficulty_level}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Score</div>
            <div className="text-lg font-semibold text-gray-800">
              {results.statistics.passed_questions}/{results.statistics.total_questions}
              <span className="text-sm text-gray-600 ml-1">
                ({results.statistics.score_percentage}%)
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Time Taken</div>
            <div className="text-lg font-semibold text-gray-800">
              {formatTime(results.time_taken_minutes)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Questions</div>
            <div className="text-lg font-semibold text-gray-800">
              {results.statistics.submitted_questions}/{results.statistics.total_questions}
            </div>
          </div>
        </div>

        {/* Score Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Performance</span>
            <span className="text-sm font-medium text-gray-700">
              {results.statistics.score_percentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                results.statistics.score_percentage >= 80
                  ? 'bg-green-600'
                  : results.statistics.score_percentage >= 60
                  ? 'bg-blue-600'
                  : results.statistics.score_percentage >= 40
                  ? 'bg-yellow-600'
                  : 'bg-red-600'
              }`}
              style={{ width: `${results.statistics.score_percentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Per-Question Results */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Question Results</h2>
        <div className="space-y-3">
          {results.questions.map((question, index) => (
            <div
              key={question.question_id}
              className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <span className="text-lg font-semibold text-gray-800 mr-3">
                    Question {index + 1}
                  </span>
                  <span className="text-gray-600">{question.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 capitalize">{question.language}</span>
                  {question.submitted ? (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      question.passed
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {question.passed ? '✓ Passed' : '✗ Failed'}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
                      Not Submitted
                    </span>
                  )}
                </div>
              </div>

              {question.submitted && (
                <>
                  {/* Test Results Summary - Enhanced with Visible/Hidden */}
                  {question.test_results && question.test_results.length > 0 && (
                    <div className="mt-3 mb-3">
                      {/* Show visible/hidden breakdown if available */}
                      {question.visible_tests_total !== undefined && question.hidden_tests_total !== undefined ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">Visible Tests:</span>
                              <span className={`font-semibold ${
                                question.visible_tests_passed === question.visible_tests_total
                                  ? 'text-green-600'
                                  : 'text-orange-600'
                              }`}>
                                {question.visible_tests_passed}/{question.visible_tests_total}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">Hidden Tests:</span>
                              <span className={`font-semibold ${
                                question.hidden_tests_passed === question.hidden_tests_total
                                  ? 'text-green-600'
                                  : 'text-orange-600'
                              }`}>
                                {question.hidden_tests_passed}/{question.hidden_tests_total}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {/* Visible tests */}
                            {Array.from({ length: question.visible_tests_total }).map((_, idx) => (
                              <div
                                key={`visible-${idx}`}
                                className={`h-2 flex-1 rounded ${
                                  idx < question.visible_tests_passed ? 'bg-green-500' : 'bg-red-500'
                                }`}
                                title={`Visible Test ${idx + 1}: ${idx < question.visible_tests_passed ? 'Passed' : 'Failed'}`}
                              ></div>
                            ))}
                            {/* Separator */}
                            <div className="w-1"></div>
                            {/* Hidden tests */}
                            {Array.from({ length: question.hidden_tests_total }).map((_, idx) => (
                              <div
                                key={`hidden-${idx}`}
                                className={`h-2 flex-1 rounded ${
                                  idx < question.hidden_tests_passed ? 'bg-green-400' : 'bg-red-400'
                                }`}
                                title={`Hidden Test ${idx + 1}: ${idx < question.hidden_tests_passed ? 'Passed' : 'Failed'}`}
                              ></div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        // Legacy display
                        <>
                          <div className="text-sm text-gray-600 mb-2">
                            Test Cases: {question.test_results.filter(r => r.passed).length}/{question.test_results.length} passed
                          </div>
                          <div className="flex gap-1">
                            {question.test_results.map((result, idx) => (
                              <div
                                key={idx}
                                className={`h-2 flex-1 rounded ${
                                  result.passed ? 'bg-green-500' : 'bg-red-500'
                                }`}
                                title={`Test ${idx + 1}: ${result.passed ? 'Passed' : 'Failed'}`}
                              ></div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-3">
                    <button
                      onClick={() => setSelectedQuestion(selectedQuestion === question.question_id ? null : question.question_id)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {selectedQuestion === question.question_id ? 'Hide Code' : 'View Code & Details'}
                    </button>
                    <button
                      onClick={() => setAnalysisModal({ testId, questionId: question.question_id, title: question.title })}
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
                    >
                      🤖 Get AI Analysis
                    </button>
                  </div>

                  {/* Code and Details */}
                  {selectedQuestion === question.question_id && (
                    <div className="mt-4 space-y-4">
                      {/* Question Description */}
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Question:</div>
                        <div className="bg-gray-50 rounded p-3 text-sm text-gray-700 whitespace-pre-wrap">
                          {question.question}
                        </div>
                      </div>

                      {/* Submitted Code */}
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Your Code:</div>
                        <pre className="bg-gray-900 text-gray-100 rounded p-4 text-sm overflow-x-auto">
                          <code>{question.code}</code>
                        </pre>
                      </div>

                      {/* Detailed Test Results */}
                      {question.test_results && question.test_results.length > 0 && (
                        <div>
                          <div className="text-sm font-medium text-gray-700 mb-2">Test Results:</div>
                          <div className="space-y-2">
                            {question.test_results.map((result, idx) => (
                              <div
                                key={idx}
                                className={`border rounded p-3 text-sm ${
                                  result.passed
                                    ? 'border-green-200 bg-green-50'
                                    : 'border-red-200 bg-red-50'
                                }`}
                              >
                                <div className="font-medium mb-1">
                                  Test {idx + 1}: {result.passed ? '✓ Passed' : '✗ Failed'}
                                </div>
                                {!result.passed && (
                                  <>
                                    <div className="text-gray-600">
                                      <span className="font-medium">Expected:</span> {result.expected}
                                    </div>
                                    <div className="text-gray-600">
                                      <span className="font-medium">Got:</span> {result.actual}
                                    </div>
                                    {result.error && (
                                      <div className="text-red-600 mt-1">
                                        <span className="font-medium">Error:</span> {result.error}
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* AI Analysis Panel */}
      {(results.status === 'completed' || results.status === 'expired') && (
        <AIAnalysisPanel testId={testId} />
      )}

      {/* Question Analysis Modal */}
      {analysisModal && (
        <QuestionAnalysisModal
          testId={analysisModal.testId}
          questionId={analysisModal.questionId}
          questionTitle={analysisModal.title}
          onClose={() => setAnalysisModal(null)}
        />
      )}
    </div>
  );
}
