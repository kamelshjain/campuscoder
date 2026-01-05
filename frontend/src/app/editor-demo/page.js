'use client';

import { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import CodeEditor to avoid SSR issues with Monaco
const CodeEditor = dynamic(() => import('@/components/CodeEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-slate-900 rounded-lg">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-slate-400">Loading Code Editor...</p>
      </div>
    </div>
  )
});

export default function EditorDemo() {
  const [output, setOutput] = useState('');
  const [savedData, setSavedData] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleSave = async ({ code, language, assignmentId }) => {
    console.log('Saving code:', { code, language, assignmentId });
    setSavedData({ code, language, timestamp: new Date().toISOString() });
    await new Promise(resolve => setTimeout(resolve, 500));
  };

  const handleExecute = async ({ code, language }) => {
    setIsExecuting(true);
    setOutput(`⏳ Executing ${language} code...\n`);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate different outputs based on language
    let result = '';
    if (language === 'javascript') {
      try {
        // Simple eval for demo (not for production!)
        result = `✅ Output:\nHello, Campus Coder!\n\n📝 Code executed successfully!`;
      } catch (e) {
        result = `❌ Error: ${e.message}`;
      }
    } else if (language === 'java') {
      result = `✅ Output:\nHello, Campus Coder!\n\n📝 Java code compiled and executed!`;
    } else if (language === 'python') {
      result = `✅ Output:\nHello, Campus Coder!\n\n📝 Python code executed!`;
    } else {
      result = `✅ Output:\nHello, Campus Coder!\n\n📝 ${language} code executed!`;
    }
    
    setOutput(result);
    setIsExecuting(false);
  };

  const sampleTestCases = [
    { input: '5', expected_output: '120', is_hidden: false },
    { input: '3', expected_output: '6', is_hidden: false },
    { input: '10', expected_output: '3628800', is_hidden: true }
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Code Editor Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Test the code editor with syntax highlighting, auto-save, and execution features.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Editor Panel */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                Code Editor
              </h2>
            </div>
            <div className="h-[600px]">
              <Suspense fallback={
                <div className="h-full flex items-center justify-center bg-slate-900">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
              }>
                <CodeEditor
                  initialCode={`// Welcome to Campus Coder!
// Write your code here

public class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, Campus Coder!");
        
        // Calculate factorial
        int n = 5;
        int result = factorial(n);
        System.out.println("Factorial of " + n + " = " + result);
    }
    
    public static int factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }
}`}
                  initialLanguage="java"
                  onSave={handleSave}
                  onExecute={handleExecute}
                  assignmentId="demo-assignment"
                  testCases={sampleTestCases}
                />
              </Suspense>
            </div>
          </div>

          {/* Output Panel */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                Output & Info
              </h2>
            </div>
            
            <div className="p-4 space-y-6">
              {/* Execution Output */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Execution Output
                </h3>
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm h-48 overflow-auto border border-gray-700">
                  {isExecuting ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-400"></div>
                      <span>Executing...</span>
                    </div>
                  ) : (
                    <pre className="whitespace-pre-wrap">{output || '👆 Click "Run Code" to execute your code...'}</pre>
                  )}
                </div>
              </div>

              {/* Save Info */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Last Saved Data
                </h3>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  {savedData ? (
                    <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <p><strong>Language:</strong> {savedData.language}</p>
                      <p><strong>Timestamp:</strong> {new Date(savedData.timestamp).toLocaleString()}</p>
                      <p><strong>Code Length:</strong> {savedData.code.length} characters</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      💾 No saves yet. Code auto-saves every 30 seconds or click &quot;Save&quot; manually.
                    </p>
                  )}
                </div>
              </div>

              {/* Feature List */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                  ✨ Features
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Monaco code editor with syntax highlighting
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Language selector (JavaScript, Python, Java, C++)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Auto-save every 30 seconds
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Test cases tab with visible examples
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Execute button with loading state
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Dark theme optimized
                  </li>
                </ul>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
                  🚀 Quick Actions
                </h3>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/test/start"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Start a Test
                  </a>
                  <a
                    href="/practice"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    Practice Mode
                  </a>
                  <a
                    href="/dashboard"
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                  >
                    Dashboard
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
