'use client';

import { useState } from 'react';

export default function AIHintPanel({ 
  code, 
  language, 
  assignmentId,
  onHintRequest 
}) {
  const [hints, setHints] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  const requestHint = async () => {
    if (!code || !assignmentId) {
      setError('Please write some code before requesting a hint');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hints`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code,
          language,
          assignmentId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate hints');
      }

      const data = await response.json();
      setHints(data.hints);
      setConfidence(data.confidence);
      
      // Add to history
      setHistory(prev => [{
        hints: data.hints,
        confidence: data.confidence,
        timestamp: new Date()
      }, ...prev].slice(0, 5)); // Keep last 5

      if (onHintRequest) {
        onHintRequest(data);
      }

    } catch (err) {
      console.error('Error requesting hint:', err);
      setError(err.message || 'Failed to generate hints. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getConfidenceColor = (conf) => {
    if (conf >= 70) return 'text-green-600';
    if (conf >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceLabel = (conf) => {
    if (conf >= 70) return 'High';
    if (conf >= 40) return 'Medium';
    return 'Low';
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">AI Hints</h3>
        <button
          onClick={requestHint}
          disabled={isLoading || !code}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Get Hint
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Current Hints */}
      {hints && (
        <div className="mb-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Current Hints</span>
            {confidence !== null && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Confidence:</span>
                <span className={`text-sm font-semibold ${getConfidenceColor(confidence)}`}>
                  {getConfidenceLabel(confidence)} ({confidence}%)
                </span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            {hints.map((hint, index) => (
              <div key={index} className="flex gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <span className="text-blue-600 font-semibold flex-shrink-0">{index + 1}.</span>
                <p className="text-sm text-gray-800">{hint}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hint History */}
      {history.length > 0 && (
        <div className="flex-1 overflow-y-auto">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Previous Hints</h4>
          <div className="space-y-3">
            {history.map((item, idx) => (
              <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500">
                    {item.timestamp.toLocaleTimeString()}
                  </span>
                  <span className={`text-xs font-medium ${getConfidenceColor(item.confidence)}`}>
                    {item.confidence}%
                  </span>
                </div>
                <div className="space-y-1">
                  {item.hints.map((hint, hintIdx) => (
                    <p key={hintIdx} className="text-xs text-gray-700">
                      {hintIdx + 1}. {hint}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!hints && !error && !isLoading && (
        <div className="flex-1 flex items-center justify-center text-center p-6">
          <div>
            <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-sm text-gray-500">
              Click &quot;Get Hint&quot; to receive AI-powered guidance
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Hints will guide your thinking without giving away the solution
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
