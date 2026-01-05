'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function TestStart() {
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleStartTest = async () => {
    try {
      setLoading(true);
      setError('');

      console.log('Step 1: Getting auth session...');
      // Get auth token from Supabase
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      console.log('Step 2: Session result:', { session: !!session, error: sessionError });
      
      if (sessionError || !session) {
        console.log('Step 3: No session, redirecting to login');
        setError('Authentication failed. Redirecting to login...');
        setTimeout(() => router.push('/login'), 2000);
        return;
      }

      const token = session.access_token;
      console.log('Step 4: Got token, making API request...');

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tests/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ difficulty_level: difficulty })
      });

      console.log('Step 5: API response status:', response.status);
      const data = await response.json();
      console.log('Step 6: API response data:', data);

      if (!response.ok) {
        throw new Error(data.error || `Failed to start test (${response.status})`);
      }

      console.log('Step 7: Success! Redirecting to test...');
      // Navigate to the test page
      router.push(`/test/${data.test.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Start Timed Test</h1>
        
        <div className="mb-6">
          <p className="text-gray-600 mb-4">
            You will have 1 hour to complete 3 randomly selected coding questions.
            The test will automatically submit when time expires.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Test Rules:</h3>
            <ul className="list-disc list-inside text-blue-800 space-y-1">
              <li>Duration: 60 minutes</li>
              <li>Questions: 3 coding problems</li>
              <li>Auto-submit: Test submits automatically when time expires</li>
              <li>Warning: You'll receive a warning at 10 minutes remaining</li>
              <li>Save often: Your code is saved with each submission</li>
            </ul>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Difficulty Level
          </label>
          <div className="space-y-3">
            <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="difficulty"
                value="easy"
                checked={difficulty === 'easy'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mr-3 h-4 w-4 text-blue-600"
              />
              <div>
                <div className="font-medium text-gray-900">Easy</div>
                <div className="text-sm text-gray-500">Basic programming concepts and simple algorithms</div>
              </div>
            </label>

            <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="difficulty"
                value="medium"
                checked={difficulty === 'medium'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mr-3 h-4 w-4 text-blue-600"
              />
              <div>
                <div className="font-medium text-gray-900">Medium</div>
                <div className="text-sm text-gray-500">Intermediate algorithms and data structures</div>
              </div>
            </label>

            <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="radio"
                name="difficulty"
                value="hard"
                checked={difficulty === 'hard'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mr-3 h-4 w-4 text-blue-600"
              />
              <div>
                <div className="font-medium text-gray-900">Hard</div>
                <div className="text-sm text-gray-500">Advanced algorithms and complex problem-solving</div>
              </div>
            </label>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={handleStartTest}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Starting Test...' : 'Start Test'}
        </button>
      </div>
    </div>
  );
}
