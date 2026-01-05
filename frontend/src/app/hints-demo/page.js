'use client';

import { useState } from 'react';
import AIHintPanel from '@/components/AIHintPanel';

export default function HintsDemoPage() {
  const [code, setCode] = useState(`function fibonacci(n) {
  // TODO: Implement fibonacci sequence
  return 0;
}`);
  const [language, setLanguage] = useState('javascript');

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Hints Demo
          </h1>
          <p className="text-gray-600">
            Test the AI hint generation feature. Write some code and click &quot;Get Hint&quot; to receive guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Input */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Your Code
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code
              </label>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-64 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Write your code here..."
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">
                Note: Demo Mode
              </h3>
              <p className="text-sm text-blue-800">
                This demo uses a mock assignment ID. In production, hints are contextual to specific assignments.
              </p>
            </div>
          </div>

          {/* AI Hints Panel */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="h-[500px]">
              <AIHintPanel
                code={code}
                language={language}
                assignmentId="demo-assignment-id"
                onHintRequest={(data) => {
                  console.log('Hints received:', data);
                }}
              />
            </div>
          </div>
        </div>

        {/* Feature Explanation */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            How AI Hints Work
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <h3 className="font-semibold text-gray-900">Contextual Analysis</h3>
              </div>
              <p className="text-sm text-gray-600">
                The AI analyzes your code, the assignment description, and the programming language to understand your context.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <h3 className="font-semibold text-gray-900">Guidance, Not Solutions</h3>
              </div>
              <p className="text-sm text-gray-600">
                You receive exactly 3 hints that guide your thinking. The system validates that hints don&apos;t contain code snippets.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <h3 className="font-semibold text-gray-900">Confidence Score</h3>
              </div>
              <p className="text-sm text-gray-600">
                Each hint set includes a confidence score (0-100) indicating how certain the AI is about its suggestions.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Key Features</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>Exactly 3 hints per request</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>Maximum 100 characters per hint</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>No code snippets in hints</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>Confidence score with each response</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>Hint history tracking</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-1">✓</span>
                <span>Fallback hints if AI unavailable</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
