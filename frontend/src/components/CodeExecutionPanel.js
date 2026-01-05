'use client';

import { useState } from 'react';

export default function CodeExecutionPanel({ 
  code, 
  onCompile, 
  onRunSample, 
  onRunCustom, 
  onSubmit,
  submitting,
  testResults,
  sampleTestCases = []
}) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customOutput, setCustomOutput] = useState(null);
  const [activeTab, setActiveTab] = useState('results'); // 'results' or 'custom'

  const handleRunCustom = async () => {
    if (!customInput.trim()) {
      alert('Please enter some input');
      return;
    }
    const result = await onRunCustom(customInput);
    setCustomOutput(result);
    setActiveTab('custom');
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700">
      {/* Execution Controls */}
      <div className="p-4 border-b dark:border-gray-700">
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={onCompile}
            disabled={submitting || !code || typeof code !== 'string' || !code.trim()}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            title="Check syntax only (Ctrl+Shift+C)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Compile
          </button>

          <button
            onClick={onRunSample}
            disabled={submitting || !code || typeof code !== 'string' || !code.trim()}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            title="Run with sample test cases"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Run Sample
          </button>

          <button
            onClick={() => setShowCustomInput(!showCustomInput)}
            disabled={submitting}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            title="Test with custom input"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Custom Input
          </button>

          <button
            onClick={onSubmit}
            disabled={submitting || !code || typeof code !== 'string' || !code.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            title="Submit and run all test cases (Ctrl+Enter)"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Running...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Submit All
              </>
            )}
          </button>
        </div>

        {/* Keyboard Shortcuts Hint */}
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          💡 Shortcuts: Ctrl+Enter (Submit) | Ctrl+S (Save) | Ctrl+Shift+C (Compile)
        </div>
      </div>

      {/* Custom Input Modal */}
      {showCustomInput && (
        <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Custom Input</h4>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Enter your test input here..."
            className="w-full h-24 p-2 border dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm"
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={handleRunCustom}
              disabled={submitting}
              className="px-4 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 disabled:bg-gray-400"
            >
              Run
            </button>
            <button
              onClick={() => setShowCustomInput(false)}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-white rounded font-medium hover:bg-gray-400 dark:hover:bg-gray-500"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Results Tabs */}
      {(testResults || customOutput) && (
        <div className="border-b dark:border-gray-700">
          <div className="flex gap-4 px-4">
            <button
              onClick={() => setActiveTab('results')}
              className={`py-2 px-4 font-medium border-b-2 transition-colors ${
                activeTab === 'results'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Test Results
            </button>
            {customOutput && (
              <button
                onClick={() => setActiveTab('custom')}
                className={`py-2 px-4 font-medium border-b-2 transition-colors ${
                  activeTab === 'custom'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Custom Output
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results Display */}
      <div className="max-h-64 overflow-y-auto">
        {activeTab === 'results' && testResults && (
          <div className="p-4 space-y-2">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Test Results: {testResults.filter(r => r.passed).length}/{testResults.length} Passed
            </h3>
            {testResults.map((result, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border ${
                  result.passed
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-medium ${
                    result.passed ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'
                  }`}>
                    {result.passed ? '✓' : '✗'} Test Case {idx + 1}
                    {result.isSample && <span className="ml-2 text-xs">(Sample)</span>}
                  </span>
                  {result.executionTime && (
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      {result.executionTime}ms
                    </span>
                  )}
                </div>
                
                {result.isSample && (
                  <div className="text-sm space-y-1 font-mono">
                    <div className="text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">Input:</span> {result.input}
                    </div>
                    <div className="text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">Expected:</span> {result.expected}
                    </div>
                    {!result.passed && (
                      <div className="text-red-700 dark:text-red-300">
                        <span className="font-semibold">Your Output:</span> {result.actual}
                      </div>
                    )}
                  </div>
                )}
                
                {result.error && (
                  <div className="mt-2 text-xs text-red-700 dark:text-red-300 font-mono bg-red-100 dark:bg-red-900/30 p-2 rounded">
                    {result.error}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'custom' && customOutput && (
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Custom Test Output</h3>
            <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border dark:border-gray-700">
              <div className="text-sm space-y-2 font-mono">
                <div className="text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Input:</span>
                  <pre className="mt-1 whitespace-pre-wrap">{customInput}</pre>
                </div>
                <div className="text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Output:</span>
                  <pre className="mt-1 whitespace-pre-wrap">{customOutput.output || 'No output'}</pre>
                </div>
                {customOutput.error && (
                  <div className="text-red-700 dark:text-red-300">
                    <span className="font-semibold">Error:</span>
                    <pre className="mt-1 whitespace-pre-wrap">{customOutput.error}</pre>
                  </div>
                )}
                {customOutput.executionTime && (
                  <div className="text-gray-600 dark:text-gray-400 text-xs">
                    Execution time: {customOutput.executionTime}ms
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
