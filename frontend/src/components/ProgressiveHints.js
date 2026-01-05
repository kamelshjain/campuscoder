'use client';

import { useState } from 'react';

export default function ProgressiveHints({ hints = [], onHintUsed }) {
  const [revealedHints, setRevealedHints] = useState([]);

  if (!hints || hints.length === 0) {
    return null;
  }

  const revealNextHint = () => {
    if (revealedHints.length < hints.length) {
      const nextHintIndex = revealedHints.length;
      setRevealedHints([...revealedHints, nextHintIndex]);
      
      // Track hint usage
      if (onHintUsed) {
        onHintUsed(nextHintIndex + 1);
      }
    }
  };

  const allHintsRevealed = revealedHints.length === hints.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          💡 Hints
        </h3>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {revealedHints.length} / {hints.length} revealed
        </span>
      </div>

      {/* Info */}
      {revealedHints.length === 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Stuck?</strong> Use hints progressively to guide you toward the solution. 
            Try to solve as much as you can before revealing the next hint.
          </p>
        </div>
      )}

      {/* Revealed Hints */}
      <div className="space-y-3 mb-4">
        {revealedHints.map((hintIndex) => {
          const hint = hints[hintIndex];
          return (
            <div
              key={hintIndex}
              className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg animate-fadeIn"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center font-bold">
                  {hintIndex + 1}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800 dark:text-gray-200">
                    {hint.text || hint}
                  </p>
                  {hint.code_snippet && (
                    <pre className="mt-2 p-2 bg-gray-800 text-gray-100 rounded text-sm overflow-x-auto">
                      <code>{hint.code_snippet}</code>
                    </pre>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reveal Next Hint Button */}
      {!allHintsRevealed && (
        <button
          onClick={revealNextHint}
          className="w-full px-4 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <span>💡</span>
          <span>Reveal Hint {revealedHints.length + 1}</span>
        </button>
      )}

      {/* All Hints Revealed */}
      {allHintsRevealed && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center">
          <p className="text-green-800 dark:text-green-200 font-medium">
            ✅ All hints revealed! You've got this!
          </p>
          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
            Try implementing the solution based on these hints.
          </p>
        </div>
      )}

      {/* Hint Usage Warning */}
      {revealedHints.length > 0 && !allHintsRevealed && (
        <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Using hints may affect your problem-solving score</p>
        </div>
      )}
    </div>
  );
}
