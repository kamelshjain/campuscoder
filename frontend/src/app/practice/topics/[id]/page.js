'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';
import ThemeToggle from '@/components/ThemeToggle';

function TopicQuestionsPage({ params }) {
  const resolvedParams = use(params);
  const [questions, setQuestions] = useState([]);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const router = useRouter();

  useEffect(() => {
    fetchQuestions();
  }, [filter]);

  const fetchQuestions = async () => {
    try {
      // Get Supabase session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        router.push('/login');
        return;
      }
      
      const token = session.access_token;
      
      // Fetch questions
      const url = filter === 'all' 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/practice/topics/${resolvedParams.id}/questions`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/practice/topics/${resolvedParams.id}/questions?difficulty=${filter}`;
      
      console.log('Fetching from:', url);
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      console.log('Response:', { status: response.status, data });
      
      if (!response.ok) {
        console.error('API Error:', data);
        throw new Error(data.error || data.details || 'Failed to fetch questions');
      }

      setQuestions(data.questions || []);
      
      // Get topic info from first question or fetch separately
      if (!topic) {
        const topicsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/practice/topics`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        const topicsData = await topicsResponse.json();
        const currentTopic = topicsData.topics.find(t => t.id === resolvedParams.id);
        setTopic(currentTopic);
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError(err.message || 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficultyLevel) => {
    switch (difficultyLevel?.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
      case 'hard':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading questions...</p>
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
                onClick={() => router.push('/practice')}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mr-4"
              >
                ← Back to Topics
              </button>
              {topic && (
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{topic.icon}</span>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">{topic.name}</h1>
                </div>
              )}
            </div>
            <div className="flex items-center">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
        
        {/* Filters */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700'
            }`}
          >
            All ({questions.length})
          </button>
          <button
            onClick={() => setFilter('easy')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'easy'
                ? 'bg-green-600 text-white'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700'
            }`}
          >
            Easy
          </button>
          <button
            onClick={() => setFilter('medium')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'medium'
                ? 'bg-yellow-600 text-white'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700'
            }`}
          >
            Medium
          </button>
          <button
            onClick={() => setFilter('hard')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'hard'
                ? 'bg-red-600 text-white'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700'
            }`}
          >
            Hard
          </button>
        </div>

        {/* Questions List */}
        {questions.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-lg">
            <p className="text-gray-600 dark:text-gray-400">No questions found for this filter.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((question, index) => (
              <button
                key={question.id}
                onClick={() => router.push(`/practice/questions/${question.id}`)}
                className="w-full bg-white dark:bg-gray-900 rounded-lg shadow hover:shadow-md transition-all p-4 text-left border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-gray-500 dark:text-gray-400 font-mono text-sm w-8">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {question.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(question.difficulty_level)}`}>
                          {question.difficulty_level}
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {question.language}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-blue-600 dark:text-blue-400">
                    →
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function TopicPage({ params }) {
  return (
    <ProtectedRoute>
      <TopicQuestionsPage params={params} />
    </ProtectedRoute>
  );
}
