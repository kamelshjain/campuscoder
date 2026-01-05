'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import OngoingTests from '@/components/OngoingTests';
import ThemeToggle from '@/components/ThemeToggle';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error || !session) {
        router.push('/login');
        return;
      }

      // Use cached data first for instant load
      const cachedUser = localStorage.getItem('userProfile');
      if (cachedUser) {
        try {
          const userData = JSON.parse(cachedUser);
          setUser(userData);
          setLoading(false);
          return;
        } catch (e) {
          console.error('Error parsing cached user:', e);
        }
      }

      // No cache - use session data
      setUser({
        id: session.user.id,
        email: session.user.email,
        role: 'student'
      });
      setLoading(false);
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem('userProfile');
      router.push('/login');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold text-white">C</span>
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">Campus Coder</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-400">{user?.email}</span>
              <ThemeToggle />
              <button
                onClick={handleSignOut}
                className="inline-flex items-center px-4 py-2 border border-slate-700 text-sm font-medium rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Ongoing Tests Component */}
          <OngoingTests />

          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 shadow-xl rounded-2xl p-8 animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Welcome Back, {user?.email?.split('@')[0]} 👋
                </h2>
                <p className="text-slate-400">Here's what's happening with your coding journey today.</p>
              </div>
              {user && (
                <div className="flex items-center gap-3 bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-700">
                  <span className="text-sm text-slate-400">Role:</span>
                  <span className="text-sm font-medium text-indigo-400 capitalize">{user.role}</span>
                </div>
              )}
            </div>

            {/* Timed Tests Section */}
            <div className="border-t border-slate-700/50 pt-8">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <span className="text-2xl">🎯</span> Timed Tests
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => router.push('/test/start')}
                  className="group p-6 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-xl hover:from-indigo-500 hover:to-blue-500 transition-all shadow-lg shadow-indigo-900/20 hover:shadow-indigo-900/40 hover:-translate-y-1 text-left relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" /></svg>
                  </div>
                  <div className="text-3xl mb-3 relative z-10">🚀</div>
                  <h4 className="font-bold text-lg mb-1 text-white relative z-10">Take Test</h4>
                  <p className="text-sm text-blue-100 relative z-10">Start a timed coding challenge</p>
                </button>

                <button
                  onClick={() => router.push('/test/history')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">📋</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">Test History</h4>
                  <p className="text-sm text-slate-400">View past results</p>
                </button>

                <button
                  onClick={() => router.push('/test/analysis')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">🤖</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">AI Analysis</h4>
                  <p className="text-sm text-slate-400">Review AI feedback</p>
                </button>

                <button
                  onClick={() => router.push('/test/trends')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">📊</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">Performance</h4>
                  <p className="text-sm text-slate-400">Track your progress</p>
                </button>
              </div>
            </div>

            {/* Question Bank Section */}
            <div className="border-t border-slate-700/50 pt-8 mt-8">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <span className="text-2xl">📚</span> Learning Resources
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => router.push('/practice')}
                  className="group p-6 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg shadow-green-900/20 hover:shadow-green-900/40 hover:-translate-y-1 text-left relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" /></svg>
                  </div>
                  <div className="text-3xl mb-3 relative z-10">💡</div>
                  <h4 className="font-bold text-lg mb-1 text-white relative z-10">Practice Mode</h4>
                  <p className="text-sm text-green-100 relative z-10">Learn at your own pace</p>
                </button>

                <button
                  onClick={() => router.push('/instructor/question-bank')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">📝</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">Question Bank</h4>
                  <p className="text-sm text-slate-400">Browse all questions</p>
                </button>

                <button
                  onClick={() => router.push('/assignments')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">💻</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">Assignments</h4>
                  <p className="text-sm text-slate-400">Work on course assignments</p>
                </button>

                <button
                  onClick={() => router.push('/editor-demo')}
                  className="group p-6 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-750 hover:border-indigo-500/50 transition-all hover:-translate-y-1 text-left"
                >
                  <div className="text-3xl mb-3">⚡</div>
                  <h4 className="font-bold text-lg mb-1 text-white group-hover:text-indigo-400 transition-colors">Code Playground</h4>
                  <p className="text-sm text-slate-400">Experiment with code freely</p>
                </button>
              </div>
            </div>

            {/* Instructor Tools Section */}
            {(user?.role === 'instructor' || user?.role === 'admin') && (
              <div className="border-t border-slate-700/50 pt-8 mt-8">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <span className="text-2xl">👨‍🏫</span> Instructor Tools
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => router.push('/instructor/dashboard')}
                    className="p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-xl hover:bg-indigo-900/30 transition-colors text-left"
                  >
                    <h4 className="font-medium text-indigo-300 mb-1">Dashboard</h4>
                    <p className="text-xs text-indigo-400/70">Manage courses & students</p>
                  </button>
                  <button
                    onClick={() => router.push('/instructor/assignments')}
                    className="p-4 bg-purple-900/20 border border-purple-500/30 rounded-xl hover:bg-purple-900/30 transition-colors text-left"
                  >
                    <h4 className="font-medium text-purple-300 mb-1">Assignments</h4>
                    <p className="text-xs text-purple-400/70">Create & edit tasks</p>
                  </button>
                  <button
                    onClick={() => router.push('/instructor/plagiarism')}
                    className="p-4 bg-red-900/20 border border-red-500/30 rounded-xl hover:bg-red-900/30 transition-colors text-left"
                  >
                    <h4 className="font-medium text-red-300 mb-1">Plagiarism</h4>
                    <p className="text-xs text-red-400/70">Check code similarity</p>
                  </button>
                  <button
                    onClick={() => router.push('/admin')}
                    className="p-4 bg-orange-900/20 border border-orange-500/30 rounded-xl hover:bg-orange-900/30 transition-colors text-left"
                  >
                    <h4 className="font-medium text-orange-300 mb-1">Admin</h4>
                    <p className="text-xs text-orange-400/70">College settings</p>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
