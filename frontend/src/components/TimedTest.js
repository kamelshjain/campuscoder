'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CodeEditor from './CodeEditor';
import CodeExecutionPanel from './CodeExecutionPanel';
import ThemeToggle from './ThemeToggle';

export default function TimedTest({ testId }) {
  const [test, setTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [code, setCode] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const router = useRouter();

  // Helper function to get auth token
  const getAuthToken = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) {
      router.push('/login');
      return null;
    }
    return session.access_token;
  };

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!code || !test) return;

    const autoSaveInterval = setInterval(() => {
      saveCodeToLocalStorage();
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [code, test, currentQuestionIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+Enter or Cmd+Enter: Submit
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmitAll();
      }
      // Ctrl+S or Cmd+S: Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveCodeToLocalStorage();
      }
      // Ctrl+Shift+C: Compile
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        handleCompile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [code, test, currentQuestionIndex]);

  // Fetch test data
  useEffect(() => {
    fetchTest();
  }, [testId]);

  // Timer countdown
  useEffect(() => {
    if (!test) return;

    const interval = setInterval(() => {
      const now = new Date();
      const expiresAt = new Date(test.expires_at);
      const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));

      setTimeRemaining(remaining);

      // Show warnings
      if (remaining === 600 && !showWarning) {
        setShowWarning(true);
        alert('⚠️ Warning: 10 minutes remaining!');
      }
      if (remaining === 300) {
        alert('⚠️ Warning: 5 minutes remaining!');
      }
      if (remaining === 60) {
        alert('⚠️ Warning: 1 minute remaining!');
      }

      // Auto-submit when time expires
      if (remaining === 0) {
        handleFinishTest(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [test, showWarning]);

  // Save code before switching questions
  const handleQuestionChange = (newIndex) => {
    // Save current code before switching
    if (test && code) {
      saveCodeToLocalStorage();
    }
    setCurrentQuestionIndex(newIndex);
  };

  // Load saved code for current question
  useEffect(() => {
    if (test && test.questions && test.questions[currentQuestionIndex]) {
      const currentQuestion = test.questions[currentQuestionIndex];
      const submission = test.submissions?.find(
        s => s.question_id === currentQuestion.question_id
      );

      // Try to load from localStorage first (for unsaved changes)
      const savedCode = loadCodeFromLocalStorage();
      setCode(savedCode || submission?.code || currentQuestion.code_template || '');
      setTestResults(submission?.test_results || null);
    }
  }, [currentQuestionIndex, test]);

  const saveCodeToLocalStorage = () => {
    if (!test) return;
    const currentQuestion = test.questions[currentQuestionIndex];
    const key = `test_${testId}_question_${currentQuestion.question_id}_code`;
    localStorage.setItem(key, code);
    setLastSaved(new Date());
  };

  const loadCodeFromLocalStorage = () => {
    if (!test) return null;
    const currentQuestion = test.questions[currentQuestionIndex];
    const key = `test_${testId}_question_${currentQuestion.question_id}_code`;
    return localStorage.getItem(key);
  };

  const fetchTest = async () => {
    try {
      const token = await getAuthToken();
      if (!token) {
        console.error('No auth token available');
        setError('Authentication failed. Please log in again.');
        return;
      }

      console.log('Fetching test:', testId);
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}`;
      console.log('URL:', url);
      console.log('Token (first 20 chars):', token.substring(0, 20) + '...');

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      const data = await response.json();
      console.log('Response data:', data);

      if (!response.ok) {
        console.error('Response not OK:', data);
        const errorMessage = data.error || `Failed to fetch test (Status: ${response.status})`;
        throw new Error(errorMessage);
      }

      if (!data.test) {
        throw new Error('No test data received from server');
      }

      if (data.test.status !== 'active') {
        console.log('Test not active, status:', data.test.status);
        setError(`Test is ${data.test.status}. Redirecting to dashboard...`);
        setTimeout(() => router.push('/dashboard'), 2000);
        return;
      }

      console.log('Test loaded successfully');
      setTest(data.test);
    } catch (err) {
      console.error('Error in fetchTest:', err);
      setError(err.message || 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCompile = async () => {
    try {
      setSubmitting(true);
      setError('');

      const token = await getAuthToken();
      if (!token) return;

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/compile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            language: currentQuestion.language
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        alert('✅ ' + data.message);
      } else {
        setError(data.message + '\n' + (data.error || ''));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunCode = async () => {
    try {
      setSubmitting(true);
      setError('');
      setTestResults(null);

      const token = await getAuthToken();
      if (!token) return;

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/run-visible`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            questionId: currentQuestion.question_id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to run visible tests');
      }

      // Check for compilation errors
      if (data.compilationError) {
        setError(data.compilationError);
        return;
      }

      // Show visible test results
      setTestResults(data.visibleTests);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunSample = async () => {
    try {
      setSubmitting(true);
      setError('');

      const token = await getAuthToken();
      if (!token) return;

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/run-sample`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            questionId: currentQuestion.question_id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to run sample tests');
      }

      setTestResults(data.testResults);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunCustom = async (customInput) => {
    try {
      const token = await getAuthToken();
      if (!token) {
        return { error: 'Authentication failed' };
      }

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/run-custom`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            input: customInput,
            language: currentQuestion.language
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return { error: data.error || 'Failed to run custom input' };
      }

      return data;
    } catch (err) {
      console.error('Error running custom input:', err);
      return { error: err.message || 'Failed to run custom input' };
    }
  };

  const handleSubmitFinal = async () => {
    const confirmed = confirm('Submit this question? This will run all test cases (visible + hidden).');
    if (!confirmed) return;

    try {
      setSubmitting(true);
      setError('');
      setTestResults(null);

      const token = await getAuthToken();
      if (!token) return;

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/submit-final`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            questionId: currentQuestion.question_id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit');
      }

      // Show success message
      alert(`✅ Submitted! Score: ${data.totalScore}%\nVisible: ${data.visiblePassed}/${data.visibleTests}\nHidden: ${data.hiddenPassed}/${data.hiddenTests}`);

      // Clear localStorage for this question
      const key = `test_${testId}_question_${currentQuestion.question_id}_code`;
      localStorage.removeItem(key);

      // Refresh test data
      await fetchTest();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAll = async () => {
    try {
      setSubmitting(true);
      setError('');

      const token = await getAuthToken();
      if (!token) return;

      const currentQuestion = test.questions[currentQuestionIndex];

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/submit-all`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            code,
            questionId: currentQuestion.question_id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit');
      }

      setTestResults(data.testResults);

      // Clear localStorage for this question
      const key = `test_${testId}_question_${currentQuestion.question_id}_code`;
      localStorage.removeItem(key);

      // Refresh test data
      await fetchTest();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishTest = async (autoSubmit = false) => {
    if (!autoSubmit) {
      const confirmed = confirm('Are you sure you want to finish the test? This cannot be undone.');
      if (!confirmed) return;
    }

    try {
      const token = await getAuthToken();
      if (!token) return;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/tests/${testId}/finish`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to finish test');
      }

      // Clear all localStorage for this test
      test.questions.forEach(q => {
        const key = `test_${testId}_question_${q.question_id}_code`;
        localStorage.removeItem(key);
      });

      alert(autoSubmit ? 'Time expired! Test auto-submitted.' : 'Test submitted successfully!');
      // Navigate to results page
      router.push(`/test/${testId}/results`);
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading test...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <div className="text-xl font-bold text-red-600 mb-4">Error Loading Test</div>
          <div className="text-gray-700 dark:text-gray-300 mb-4">{error}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Test ID: {testId}
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <div className="text-xl font-bold text-red-600 mb-4">Test Not Found</div>
          <div className="text-gray-700 dark:text-gray-300 mb-4">
            The test you're looking for doesn't exist or you don't have permission to access it.
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Test ID: {testId}
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Validate test has questions
  if (!test.questions || test.questions.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <div className="text-xl font-bold text-red-600 mb-4">Invalid Test</div>
          <div className="text-gray-700 dark:text-gray-300 mb-4">
            This test has no questions. Please contact your instructor.
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex];

  // Additional safety check
  if (!currentQuestion) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
          <div className="text-xl font-bold text-red-600 mb-4">Question Not Found</div>
          <div className="text-gray-700 dark:text-gray-300 mb-4">
            Unable to load question {currentQuestionIndex + 1}. Please try refreshing the page.
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }
  const isLastQuestion = currentQuestionIndex === test.questions.length - 1;
  const timeWarning = timeRemaining <= 600; // 10 minutes or less

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Timed Test - {test.difficulty_level.charAt(0).toUpperCase() + test.difficulty_level.slice(1)}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Question {currentQuestionIndex + 1} of {test.questions.length}
              {lastSaved && <span className="ml-4">💾 Last saved: {lastSaved.toLocaleTimeString()}</span>}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className={`text-3xl font-bold ${timeWarning ? 'text-red-600 animate-pulse' : 'text-gray-800 dark:text-white'}`}>
                {formatTime(timeRemaining)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Time Remaining</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Question Panel */}
        <div className="w-1/3 bg-gray-50 dark:bg-gray-900 p-6 overflow-y-auto border-r dark:border-gray-700">
          <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{currentQuestion.title}</h2>

          <div className="mb-4">
            <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 capitalize">
              {currentQuestion.difficulty}
            </span>
          </div>

          <div className="prose prose-sm max-w-none dark:prose-invert mb-4">
            <pre className="whitespace-pre-wrap bg-white dark:bg-gray-800 p-4 rounded border dark:border-gray-700 text-gray-900 dark:text-gray-100">
              {currentQuestion.question}
            </pre>
          </div>

          {/* Sample Test Cases */}
          {currentQuestion.test_cases && currentQuestion.test_cases.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">📝 Sample Test Cases:</h3>
              <div className="space-y-3">
                {currentQuestion.test_cases
                  .filter(tc => !tc.is_hidden)
                  .slice(0, 2)
                  .map((testCase, idx) => (
                    <div key={idx} className="bg-white dark:bg-gray-800 p-3 rounded-lg border dark:border-gray-700">
                      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                        Example {idx + 1}:
                      </div>
                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Input:</span>
                          <code className="ml-2 text-blue-600 dark:text-blue-400">{testCase.input}</code>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">Expected Output:</span>
                          <code className="ml-2 text-green-600 dark:text-green-400">{testCase.expected_output}</code>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Question Navigation */}
          <div className="mt-6 space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Questions:</p>
            <div className="flex flex-wrap gap-2">
              {test.questions.map((q, idx) => {
                const hasSubmission = test.submissions?.some(
                  s => s.question_id === q.question_id
                );
                return (
                  <button
                    key={q.question_id}
                    onClick={() => handleQuestionChange(idx)}
                    className={`w-10 h-10 rounded-lg font-medium transition-colors ${idx === currentQuestionIndex
                        ? 'bg-blue-600 text-white'
                        : hasSubmission
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border border-green-300 dark:border-green-700'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                      }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="mt-6 flex gap-2">
            {currentQuestionIndex > 0 && (
              <button
                onClick={() => handleQuestionChange(currentQuestionIndex - 1)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                ← Previous
              </button>
            )}
            {!isLastQuestion && (
              <button
                onClick={() => handleQuestionChange(currentQuestionIndex + 1)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Next →
              </button>
            )}
          </div>

          {/* Finish Test Button */}
          <button
            onClick={() => handleFinishTest(false)}
            className="w-full mt-4 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
          >
            🏁 Finish Test
          </button>
        </div>

        {/* Code Editor Panel */}
        <div className="flex-1 flex flex-col">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            <CodeEditor
              code={code}
              onChange={(newValues) => setCode(newValues.code)}
              language={currentQuestion.language}
            />
          </div>

          {/* Action Buttons */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t dark:border-gray-700 flex gap-3">
            <button
              onClick={handleRunCode}
              disabled={submitting || !code.trim()}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Running...
                </>
              ) : (
                <>
                  ▶️ Run Code
                </>
              )}
            </button>
            <button
              onClick={handleSubmitFinal}
              disabled={submitting || !code.trim()}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              ✅ Submit Question
            </button>
          </div>

          {/* Test Results Console */}
          {testResults && testResults.length > 0 && (
            <div className="p-4 bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 max-h-64 overflow-y-auto">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Test Results:</h3>
              <div className="space-y-2">
                {testResults.map((result, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${
                      result.passed
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{result.passed ? '✅' : '❌'}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        Test {idx + 1}: {result.passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <div className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
                      <div>
                        <span className="font-semibold">Input:</span>
                        <code className="ml-2 text-blue-600 dark:text-blue-400">{result.input}</code>
                      </div>
                      <div>
                        <span className="font-semibold">Expected:</span>
                        <code className="ml-2 text-green-600 dark:text-green-400">{result.expected}</code>
                      </div>
                      <div>
                        <span className="font-semibold">Your Output:</span>
                        <code className={`ml-2 ${result.passed ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {result.actual || '(no output)'}
                        </code>
                      </div>
                      {result.error && (
                        <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/30 rounded text-red-700 dark:text-red-300">
                          <span className="font-semibold">Error:</span> {result.error}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
