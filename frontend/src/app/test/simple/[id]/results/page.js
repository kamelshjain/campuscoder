'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SimpleTestResultsPage() {
  const [testData, setTestData] = useState(null);
  const [overallScore, setOverallScore] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const savedTest = localStorage.getItem('currentTest');
    if (savedTest) {
      const test = JSON.parse(savedTest);
      setTestData(test);
      
      // Calculate overall score
      if (test.submissions && test.submissions.length > 0) {
        const totalScore = test.submissions.reduce((sum, sub) => sum + sub.score, 0);
        const avgScore = Math.round(totalScore / test.submissions.length);
        setOverallScore(avgScore);
        
        // Save to history
        saveToHistory(test, avgScore);
      }
    } else {
      router.push('/test/simple');
    }
  }, []);

  const saveToHistory = (test, score) => {
    const historyItem = {
      id: test.id,
      difficulty: test.difficulty,
      score: score,
      questionsCompleted: test.submissions?.length || 0,
      totalQuestions: test.questions.length,
      questionScores: test.submissions?.map(s => s.score) || [],
      completedAt: new Date().toISOString(),
      duration: calculateDuration(test.startTime)
    };
    
    // Get existing history
    const historyKey = 'testHistory';
    const existingHistory = localStorage.getItem(historyKey);
    let history = [];
    
    if (existingHistory) {
      try {
        history = JSON.parse(existingHistory);
      } catch (e) {
        history = [];
      }
    }
    
    // Add new test to history
    history.unshift(historyItem);
    
    // Keep only last 50 tests
    if (history.length > 50) {
      history = history.slice(0, 50);
    }
    
    localStorage.setItem(historyKey, JSON.stringify(history));
  };

  const calculateDuration = (startTime) => {
    if (!startTime) return 'N/A';
    const start = new Date(startTime);
    const end = new Date();
    const diff = end - start;
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBackground = (score) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  if (!testData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading results...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Complete!</h1>
            <p className="text-gray-600">Here are your results</p>
          </div>

          {/* Overall Score */}
          <div className={`text-center p-6 rounded-lg border-2 mb-8 ${getScoreBackground(overallScore)}`}>
            <div className={`text-6xl font-bold mb-2 ${getScoreColor(overallScore)}`}>
              {overallScore}%
            </div>
            <div className="text-lg font-medium text-gray-700">Overall Score</div>
            <div className="text-sm text-gray-600 mt-2">
              {testData.submissions?.length || 0} questions completed
            </div>
          </div>

          {/* Question Results */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Question Breakdown</h2>
            
            {testData.questions.map((question, index) => {
              const submission = testData.submissions?.find(sub => sub.questionId === question.id);
              
              return (
                <div key={question.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        Question {index + 1}: {question.title}
                      </h3>
                      <p className="text-gray-600 text-sm">{question.difficulty} level</p>
                    </div>
                    {submission && (
                      <div className={`text-2xl font-bold ${getScoreColor(submission.score)}`}>
                        {submission.score}%
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-700">{question.question}</p>
                  </div>

                  {submission ? (
                    <div>
                      <div className="mb-4">
                        <h4 className="font-medium mb-2">Your Solution:</h4>
                        <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
                          <code>{submission.code || 'No code submitted'}</code>
                        </pre>
                      </div>
                      
                      <div className={`p-3 rounded border ${getScoreBackground(submission.score)}`}>
                        <h4 className="font-medium mb-1">Feedback:</h4>
                        <p className="text-sm">{submission.feedback}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-gray-600 text-sm">Not attempted</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Performance Summary */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-3">Performance Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="font-medium text-blue-800">Questions Completed</div>
                <div className="text-blue-700">{testData.submissions?.length || 0} / {testData.questions.length}</div>
              </div>
              <div>
                <div className="font-medium text-blue-800">Average Score</div>
                <div className="text-blue-700">{overallScore}%</div>
              </div>
              <div>
                <div className="font-medium text-blue-800">Difficulty Level</div>
                <div className="text-blue-700 capitalize">{testData.difficulty}</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex gap-4 justify-center">
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('currentTest');
                router.push('/test/simple');
              }}
              className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 font-medium"
            >
              Take Another Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}