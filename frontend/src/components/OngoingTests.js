'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function OngoingTests() {
  const [ongoingTests, setOngoingTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchOngoingTests();
  }, []);

  const fetchOngoingTests = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tests/ongoing`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch ongoing tests');
      }

      const data = await response.json();
      setOngoingTests(data.tests || []);
    } catch (err) {
      console.error('Error fetching ongoing tests:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (expiresAt) => {
    const now = new Date();
    const end = new Date(expiresAt);
    const diff = end - now;
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleResumeTest = async (testId) => {
    try {
      // Show loading state
      const testElement = document.getElementById(`test-${testId}`);
      if (testElement) {
        testElement.classList.add('opacity-50', 'pointer-events-none');
      }

      // Navigate to test
      router.push(`/test/${testId}`);
    } catch (error) {
      console.error('Error resuming test:', error);
      alert('Failed to resume test. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-3"></div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
        <p className="text-yellow-800 dark:text-yellow-200 text-sm">
          Debug: {error} - Check browser console for details
        </p>
      </div>
    );
  }

  if (ongoingTests.length === 0) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
          <p className="text-blue-800 dark:text-blue-200 text-sm">
            No ongoing tests. <a href="/test/start" className="underline font-medium hover:text-blue-600 dark:hover:text-blue-400">Start a new test</a> to begin coding!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          <span className="w-3 h-3 bg-orange-500 rounded-full mr-2 animate-pulse"></span>
          Ongoing Tests
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">{ongoingTests.length} active</span>
      </div>

      <div className="space-y-3">
        {ongoingTests.map((test) => {
          const timeRemaining = formatTimeRemaining(test.expires_at);
          const isExpired = timeRemaining === 'Expired';
          
          return (
            <div
              key={test.id}
              id={`test-${test.id}`}
              className={`flex items-center justify-between p-4 border rounded-lg transition-all ${
                isExpired 
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 opacity-60' 
                  : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/30 hover:shadow-md'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {test.difficulty_level?.charAt(0).toUpperCase() + test.difficulty_level?.slice(1) || 'Standard'} Test
                  </h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isExpired 
                      ? 'bg-red-200 dark:bg-red-900 text-red-800 dark:text-red-200' 
                      : 'bg-orange-200 dark:bg-orange-900 text-orange-800 dark:text-orange-200'
                  }`}>
                    {isExpired ? 'Expired' : test.status || 'In Progress'}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Started: {new Date(test.started_at).toLocaleTimeString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Questions: {test.questions?.length || 0}
                  </span>
                  <span className={`font-medium flex items-center gap-1 ${
                    isExpired ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'
                  }`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {isExpired ? 'Time Expired' : `Time left: ${timeRemaining}`}
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => handleResumeTest(test.id)}
                disabled={isExpired}
                className={`ml-4 px-6 py-2 rounded-md font-medium transition-all flex items-center gap-2 ${
                  isExpired
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-orange-600 text-white hover:bg-orange-700 hover:shadow-lg transform hover:scale-105'
                }`}
              >
                {isExpired ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Expired
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Continue Test
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
        <p className="text-blue-800 dark:text-blue-200 text-sm">
          💡 <strong>Tip:</strong> Tests expire after the time limit. Make sure to complete them before time runs out!
        </p>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-4 flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={fetchOngoingTests}
          className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
        <a
          href="/test/history"
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
        >
          View All Tests
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </a>
      </div>
    </div>
  );
}