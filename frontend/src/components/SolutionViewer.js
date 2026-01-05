'use client';

import { useState } from 'react';
import Editor from '@monaco-editor/react';

export default function SolutionViewer({ question, userSolved = false }) {
  const [showSolution, setShowSolution] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  if (!question) return null;

  const hasSolution = question.solution_code || question.solution_explanation;

  if (!hasSolution) {
    return (
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          No solution available for this problem yet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          💡 Solution
        </h3>
        {!userSolved && (
          <span className="text-sm text-orange-600 dark:text-orange-400">
            ⚠️ Try solving it yourself first!
          </span>
        )}
      </div>

      {/* Warning for unsolved problems */}
      {!userSolved && !showSolution && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Note:</strong> Viewing the solution before solving the problem yourself 
            may reduce your learning. Try to solve it first, or at least attempt it for 
            15-20 minutes before checking the solution.
          </p>
        </div>
      )}

      {/* Solution Explanation */}
      {question.solution_explanation && (
        <div className="mb-6">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center justify-between w-full px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <span className="font-semibold text-blue-900 dark:text-blue-200">
              📖 Approach & Explanation
            </span>
            <span className="text-blue-600 dark:text-blue-400">
              {showExplanation ? '▼' : '▶'}
            </span>
          </button>

          {showExplanation && (
            <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {question.solution_explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Solution Code */}
      {question.solution_code && (
        <div>
          <button
            onClick={() => setShowSolution(!showSolution)}
            className="flex items-center justify-between w-full px-4 py-3 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors mb-3"
          >
            <span className="font-semibold text-green-900 dark:text-green-200">
              💻 Reference Solution Code
            </span>
            <span className="text-green-600 dark:text-green-400">
              {showSolution ? '▼' : '▶'}
            </span>
          </button>

          {showSolution && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {question.language || 'Python'}
                </span>
              </div>
              <Editor
                height="400px"
                language={question.language?.toLowerCase() || 'python'}
                value={question.solution_code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  lineNumbers: 'on',
                  renderLineHighlight: 'none',
                  contextmenu: false
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Complexity Analysis */}
      {(question.time_complexity || question.space_complexity) && showSolution && (
        <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <h4 className="font-semibold text-purple-900 dark:text-purple-200 mb-2">
            ⚡ Complexity Analysis
          </h4>
          <div className="space-y-1 text-sm">
            {question.time_complexity && (
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Time:</strong> {question.time_complexity}
              </p>
            )}
            {question.space_complexity && (
              <p className="text-gray-700 dark:text-gray-300">
                <strong>Space:</strong> {question.space_complexity}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
          💡 Learning Tips
        </h4>
        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
          <li>• Try to understand the approach, not just memorize the code</li>
          <li>• Implement the solution yourself without looking at the code</li>
          <li>• Think about edge cases and how the solution handles them</li>
          <li>• Consider alternative approaches and their trade-offs</li>
        </ul>
      </div>
    </div>
  );
}
