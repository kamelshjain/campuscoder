'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SimpleTestPage() {
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleStartTest = async () => {
    setLoading(true);
    setError('');

    try {
      // Create a simple test directly without backend API
      const testId = 'test-' + Date.now();
      
      // Store test data in localStorage for now
      const testData = {
        id: testId,
        difficulty: difficulty,
        startTime: new Date().toISOString(),
        questions: [
          {
            id: 1,
            title: "Two Sum",
            question: "Given an array of integers and a target, return indices of two numbers that add up to target.",
            difficulty: difficulty,
            language: "java",
            testCases: {
              visible: [
                { input: "[2,7,11,15], target = 9", expected: "[0,1]" }
              ],
              hidden: [
                { input: "[3,2,4], target = 6", expected: "[1,2]" },
                { input: "[3,3], target = 6", expected: "[0,1]" }
              ]
            }
          },
          {
            id: 2,
            title: "Reverse String",
            question: "Write a function that reverses a string.",
            difficulty: difficulty,
            language: "java",
            testCases: {
              visible: [
                { input: "\"hello\"", expected: "\"olleh\"" }
              ],
              hidden: [
                { input: "\"world\"", expected: "\"dlrow\"" },
                { input: "\"java\"", expected: "\"avaj\"" }
              ]
            }
          },
          {
            id: 3,
            title: "Palindrome Check",
            question: "Determine if an integer is a palindrome without converting to string.",
            difficulty: difficulty,
            language: "java",
            testCases: {
              visible: [
                { input: "121", expected: "true" }
              ],
              hidden: [
                { input: "-121", expected: "false" },
                { input: "10", expected: "false" }
              ]
            }
          }
        ],
        currentQuestion: 0,
        timeLimit: 60 * 60 * 1000, // 1 hour
        endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString()
      };

      localStorage.setItem('currentTest', JSON.stringify(testData));
      
      // Navigate to test
      router.push(`/test/simple/${testId}`);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Start Simple Test</h1>
          <p className="text-gray-600 mb-8">
            This is a simplified test system that works without backend authentication issues.
          </p>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Difficulty Level:
            </label>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="difficulty"
                  value="easy"
                  checked={difficulty === 'easy'}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">Easy</div>
                  <div className="text-sm text-gray-500">Basic programming concepts</div>
                </div>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="difficulty"
                  value="medium"
                  checked={difficulty === 'medium'}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">Medium</div>
                  <div className="text-sm text-gray-500">Intermediate algorithms</div>
                </div>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="difficulty"
                  value="hard"
                  checked={difficulty === 'hard'}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">Hard</div>
                  <div className="text-sm text-gray-500">Advanced problem-solving</div>
                </div>
              </label>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          <button
            onClick={handleStartTest}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 disabled:bg-gray-400 font-medium text-lg"
          >
            {loading ? 'Starting Test...' : 'Start Simple Test'}
          </button>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="font-medium text-blue-900 mb-2">Test Details:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 3 coding questions</li>
              <li>• 60 minutes time limit</li>
              <li>• Java programming language</li>
              <li>• Instant feedback on submission</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}