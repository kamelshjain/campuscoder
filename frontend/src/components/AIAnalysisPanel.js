'use client';

import { useState, useEffect } from 'react';

export default function AIAnalysisPanel({ testId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalysis();
  }, [testId]);

  const fetchAnalysis = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/analysis`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.status === 404) {
        // Analysis doesn't exist yet
        setAnalysis(null);
      } else if (response.ok) {
        const data = await response.json();
        setAnalysis(data.analysis);
      } else {
        throw new Error('Failed to fetch analysis');
      }
    } catch (err) {
      console.error('Error fetching analysis:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAnalysis = async () => {
    try {
      setGenerating(true);
      setError('');

      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/generate-analysis`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate analysis');
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center">
          <div className="text-gray-600">Loading analysis...</div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="text-2xl mb-4">🤖</div>
          <h3 className="text-xl font-bold mb-2">AI Performance Analysis</h3>
          <p className="text-gray-600 mb-4">
            Get personalized feedback on your test performance with AI-powered analysis.
          </p>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
              {error}
            </div>
          )}
          <button
            onClick={handleGenerateAnalysis}
            disabled={generating}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {generating ? 'Generating Analysis...' : 'Generate AI Analysis'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 flex items-center">
          <span className="mr-2">🤖</span>
          AI Performance Analysis
        </h2>
        <div className="text-sm text-gray-500">
          Generated on {new Date(analysis.generated_at).toLocaleDateString()}
        </div>
      </div>

      {/* Overall Assessment */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2 flex items-center">
          <span className="mr-2">📊</span>
          Overall Assessment
        </h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900">Overall Score</span>
            <span className="text-2xl font-bold text-blue-600">{analysis.overall_score}%</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2 mb-3">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${analysis.overall_score}%` }}
            ></div>
          </div>
          <p className="text-gray-700">{analysis.overall_analysis}</p>
        </div>
      </div>

      {/* Strengths */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <span className="mr-2">✅</span>
          Your Strengths
        </h3>
        <ul className="space-y-2">
          {analysis.strengths.map((strength, index) => (
            <li key={index} className="flex items-start">
              <span className="text-green-600 mr-2 mt-1">•</span>
              <span className="text-gray-700">{strength}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <span className="mr-2">💡</span>
          Areas for Improvement
        </h3>
        <ul className="space-y-2">
          {analysis.improvements.map((improvement, index) => (
            <li key={index} className="flex items-start">
              <span className="text-orange-600 mr-2 mt-1">•</span>
              <span className="text-gray-700">{improvement}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Tips */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <span className="mr-2">🎯</span>
          Tips for Better Solutions
        </h3>
        <ul className="space-y-2">
          {analysis.tips.map((tip, index) => (
            <li key={index} className="flex items-start">
              <span className="text-blue-600 mr-2 mt-1">•</span>
              <span className="text-gray-700">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Per-Question Feedback */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <span className="mr-2">📝</span>
          Per-Question Feedback
        </h3>
        <div className="space-y-4">
          {analysis.question_feedback.map((qf, index) => (
            <div key={qf.question_id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-800">
                  Question {index + 1}: {qf.question_title}
                </h4>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  qf.passed 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {qf.passed ? '✓ PASSED' : '✗ FAILED'}
                </span>
              </div>

              {/* Scores */}
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Code Quality</div>
                  <div className="flex items-center">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${qf.code_quality_score}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{qf.code_quality_score}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Efficiency</div>
                  <div className="flex items-center">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${qf.efficiency_score}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{qf.efficiency_score}%</span>
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className="mb-3">
                <p className="text-gray-700 text-sm">{qf.feedback}</p>
              </div>

              {/* Suggestions */}
              {qf.suggestions && qf.suggestions.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-1">Suggestions:</div>
                  <ul className="space-y-1">
                    {qf.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-start">
                        <span className="mr-2">→</span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Focus */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-2 flex items-center text-purple-900">
          <span className="mr-2">🎓</span>
          Recommended Focus Areas
        </h3>
        <p className="text-sm text-purple-800 mb-2">
          Based on your performance, we recommend focusing on:
        </p>
        <ul className="space-y-1">
          {analysis.recommended_focus.map((focus, index) => (
            <li key={index} className="text-sm text-purple-900 flex items-center">
              <span className="mr-2">•</span>
              <span>{focus}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
