'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Home() {
  const [isBackendDown, setIsBackendDown] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('http://localhost:4000/health');
        if (!res.ok) {
          setIsBackendDown(true);
        } else {
          setIsBackendDown(false);
        }
      } catch (error) {
        setIsBackendDown(true);
      }
    };

    checkHealth();
    // Poll every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold">C</span>
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                Campus Coder
              </h1>
            </div>
            <div className="flex space-x-4">
              <Link href="/login" className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Login
              </Link>
              <Link href="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20">
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-20 animate-fade-in-up">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm font-medium">
            🚀 The Future of Coding Education
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Master Coding with <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
              Intelligent Feedback
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            An advanced platform designed for students to learn, practice, and master programming with real-time execution and AI-powered guidance.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register" className="group relative px-8 py-4 bg-indigo-600 rounded-xl text-lg font-semibold shadow-xl shadow-indigo-500/20 hover:bg-indigo-500 transition-all hover:-translate-y-1">
              Get Started Free
              <span className="absolute inset-0 rounded-xl bg-white/20 group-hover:opacity-0 transition-opacity"></span>
            </Link>
            <Link href="/editor-demo" className="px-8 py-4 bg-slate-800 rounded-xl text-lg font-semibold border border-slate-700 hover:bg-slate-700 transition-all hover:-translate-y-1">
              Try Live Demo
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {[
            {
              icon: "💻",
              title: "Pro Code Editor",
              desc: "Monaco-powered editor with IntelliSense for JS, Python, Java, and C++.",
              link: "/editor-demo",
              linkText: "Try Editor"
            },
            {
              icon: "⚡",
              title: "Instant Execution",
              desc: "Run code in real-time via Judge0 API with immediate output and feedback.",
              link: "/editor",
              linkText: "Learn More"
            },
            {
              icon: "🤖",
              title: "AI Assistant",
              desc: "Smart hints that guide you towards the solution without giving it away.",
              link: "/hints-demo",
              linkText: "Try Hints"
            },
            {
              icon: "📝",
              title: "Assignments",
              desc: "Structured coding tasks with automated test cases and grading.",
              link: "/assignments",
              linkText: "View Tasks"
            },
            {
              icon: "🔍",
              title: "Plagiarism Check",
              desc: "Advanced JPlag integration to ensure code originality and integrity.",
              link: "/instructor/plagiarism",
              linkText: "Learn More"
            },
            {
              icon: "🏫",
              title: "Institution Ready",
              desc: "Built for colleges with multi-tenant support and admin dashboards.",
              link: "/admin",
              linkText: "Admin Panel"
            }
          ].map((feature, index) => (
            <div key={index} className={`bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 transition-all hover:bg-slate-800 group animate-fade-in-up delay-${(index + 1) * 100}`}>
              <div className="w-12 h-12 bg-slate-700/50 rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-indigo-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-400 mb-6 leading-relaxed">
                {feature.desc}
              </p>
              <Link href={feature.link} className="inline-flex items-center text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                {feature.linkText} <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-3xl p-10 border border-indigo-500/20 backdrop-blur-md animate-fade-in-up delay-300">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Quick Access</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: "🔐", label: "Login", href: "/login" },
              { icon: "📝", label: "Register", href: "/register" },
              { icon: "📊", label: "Dashboard", href: "/dashboard" },
              { icon: "🎮", label: "Try Demo", href: "/editor-demo" }
            ].map((item, i) => (
              <Link key={i} href={item.href} className="flex flex-col items-center justify-center p-6 bg-slate-900/50 rounded-xl border border-slate-700/50 hover:bg-indigo-600/20 hover:border-indigo-500/50 transition-all group">
                <span className="text-3xl mb-3 group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="font-medium text-slate-300 group-hover:text-white">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Status Notice */}
        {isBackendDown && (
          <div className="mt-12 max-w-3xl mx-auto animate-fade-in-up delay-300">
            <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="text-amber-500 font-semibold mb-1">Backend Connection Issue</h3>
                <p className="text-sm text-amber-200/80">
                  The backend server appears to be offline. Some features requiring database access may not work.
                  Please check <code className="bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-200">backend/src/db/SETUP.md</code> for setup instructions.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <p className="text-slate-400 mb-4">© 2025 Campus Coder. All rights reserved.</p>
            <p className="text-sm text-slate-600">Built with Next.js 14, Express, and Supabase</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
