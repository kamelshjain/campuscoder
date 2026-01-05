'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';
import ThemeToggle from '@/components/ThemeToggle';

function PracticeHomePage() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      // Get Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        router.push('/login');
        return;
      }
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/practice/topics`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        }
      );

      const data = await response.json();
      
      // Handle token expiration
      if (response.status === 401 || response.status === 403) {
        await supabase.auth.signOut();
        router.push('/login?expired=true');
        return;
      }
      
      if (!response.ok) throw new Error(data.error);

      setTopics(data.topics);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading topics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      {/* Header */}
      <nav className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mr-4"
              >
                ← Back
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Practice Mode</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/practice/progress')}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                📊 My Progress
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Practice at Your Own Pace
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            No time limits. Get hints. View solutions. Master coding one topic at a time.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map((topic) => (
            <button
              key={topic.id}
              onClick={() => router.push(`/practice/topics/${topic.id}`)}
              className="bg-white dark:bg-gray-900 rounded-xl shadow-md hover:shadow-xl transition-all p-6 text-left border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="text-4xl">{topic.icon}</div>
                <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
                  {topic.questionCount} problems
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {topic.name}
              </h3>
              
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                {topic.description}
              </p>

              <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium">
                Start Practicing →
              </div>
            </button>
          ))}
        </div>

        {/* Features Section */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl mb-4">⏰</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Time Limit</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Take your time to understand and solve problems at your own pace
            </p>
          </div>
          
          <div className="text-center">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Get Hints</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Stuck? Get progressive hints to guide you in the right direction
            </p>
          </div>
          
          <div className="text-center">
            <div className="text-4xl mb-4">✅</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">View Solutions</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Learn from reference solutions after attempting the problem
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PracticePage() {
  return (
    <ProtectedRoute>
      <PracticeHomePage />
    </ProtectedRoute>
  );
}
