'use client';

import { useState } from 'react';

export default function SubmissionResults({ submission, onClose }) {
  const [showDetails, setShowDetails] = useState(false);

  if (!submission) return null;

  const testResults = submission.test_results || [];
  const passedTests = testResults.filter(t => t.passed).length;
  const totalTests = testResults.length;
  const allPassed = passedTests === totalTests && totalTests > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className={`px-6 py-4 border-b ${allPassed ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Submission Results
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Submitted at {new Date(submission.submitted_at).toLocaleString()}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Score Summary */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Test Results: {passedTests} / {totalTests} Passed
              </h3>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${allPassed ? 'bg-green-500' : 'bg-yellow-500'
                    }`}
                  style={{ width: `${totalTests > 0 ? (passedTests / totalTests) * 100 : 0}%` }}
                />
              </div>
            </div>
            {allPassed && (
              <div className="ml-4 text-green-600 text-4xl">
                ✓
              </div>
            )}
          </div>
        </div>

        {/* Test Cases */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {testResults.map((result, index) => {
              const isHidden = result.is_hidden || result.actual_output === 'Hidden';

              return (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${result.passed
                      ? 'border-green-300 bg-green-50'
                      : 'border-red-300 bg-red-50'
                    }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">
                      {isHidden ? `Hidden Test Case ${index + 1}` : `Test Case ${index + 1}`}
                    </h4>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${result.passed
                          ? 'bg-green-200 text-green-800'
                          : 'bg-red-200 text-red-800'
                        }`}
                    >
                      {result.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>

                  {!isHidden ? (
                    <div className="space-y-3">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-1">
                          Expected Output:
                        </h5>
                        <pre className="bg-white p-3 rounded border border-gray-300 text-sm overflow-x-auto">
                          {result.expected_output}
                        </pre>
                      </div>

                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-1">
                          Your Output:
                        </h5>
                        <pre className={`p-3 rounded border text-sm overflow-x-auto ${result.passed
                            ? 'bg-white border-gray-300'
                            : 'bg-red-50 border-red-300'
                          }`}>
                          {result.actual_output || '(no output)'}
                        </pre>
                      </div>

                      {result.error && (
                        <div>
                          <h5 className="text-sm font-medium text-red-700 mb-1">
                            Error:
                          </h5>
                          <pre className="bg-red-100 p-3 rounded border border-red-300 text-sm text-red-800 overflow-x-auto">
                            {result.error}
                          </pre>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 italic">
                      Details hidden for this test case.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {showDetails ? 'Hide' : 'Show'} Submission Details
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Close
          </button>
        </div>

        {/* Submission Details */}
        {showDetails && (
          <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 max-h-64 overflow-y-auto">
            <h4 className="font-semibold text-gray-900 mb-2">Submitted Code:</h4>
            <pre className="bg-white p-4 rounded border border-gray-300 text-sm overflow-x-auto">
              {submission.code}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
