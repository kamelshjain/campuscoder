'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import CodeEditor from '@/components/CodeEditor';
import AIHintPanel from '@/components/AIHintPanel';
import SubmissionResults from '@/components/SubmissionResults';

function EditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignmentId = searchParams.get('assignment');

  const [assignment, setAssignment] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    if (assignmentId) {
      fetchAssignment();
      loadDraft();
    } else {
      setLoading(false);
    }
  }, [assignmentId]);

  const fetchAssignment = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/assignments/${assignmentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch assignment');
      }

      const data = await response.json();
      setAssignment(data);
      setLanguage(data.language || 'javascript');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDraft = async () => {
    // TODO: Load saved draft from code_drafts table
    // For now, just use empty code
  };

  const handleSave = async ({ code: newCode, language: newLang }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      // Update local state immediately
      setCode(newCode);
      setLanguage(newLang);

      // TODO: Save to code_drafts table
      console.log('Code saved:', { code: newCode, language: newLang, assignmentId });
    } catch (err) {
      console.error('Save failed:', err);
      throw err;
    }
  };

  const handleExecute = async ({ code: codeToExecute, language: lang }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code: codeToExecute,
          language: lang,
          stdin: ''
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Execution failed');
      }

      const result = await response.json();
      setOutput(result);
    } catch (err) {
      console.error('Execution failed:', err);
      setOutput({
        error: err.message,
        stdout: '',
        stderr: err.message
      });
    }
  };

  const handleSubmit = async () => {
    if (!assignmentId) {
      alert('No assignment selected');
      return;
    }

    if (!code.trim()) {
      alert('Please write some code before submitting');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to submit your code? It will be tested against all test cases.'
    );

    if (!confirmed) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          assignment_id: assignmentId,
          code: code
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Submission failed');
      }

      const result = await response.json();
      setSubmissionResult(result);
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to submit code: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(assignmentId ? `/assignments/${assignmentId}` : '/dashboard')}
              className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </button>
            {assignment && (
              <h1 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 text-xs border border-indigo-500/30">Assignment</span>
                {assignment.title}
              </h1>
            )}
          </div>
          {assignmentId && (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className={`px-6 py-2 rounded-lg transition-all font-medium shadow-lg ${submitting
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-500 shadow-green-900/20 hover:shadow-green-900/40 hover:-translate-y-0.5'
                }`}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Submitting...
                </span>
              ) : 'Submit Solution'}
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side - Code Editor and Output */}
        <div className="flex-1 flex flex-col p-4 gap-4 min-w-0">
          {/* Code Editor */}
          <div className="flex-1 min-h-0 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
            <CodeEditor
              initialCode={code}
              initialLanguage={language}
              onSave={handleSave}
              onExecute={handleExecute}
              onChange={({ code: newCode, language: newLang }) => {
                setCode(newCode);
                setLanguage(newLang);
              }}
              assignmentId={assignmentId}
              theme="vs-dark"
              testCases={assignment?.test_cases || []}
            />
          </div>

          {/* Output Panel */}
          {output && (
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-auto shadow-xl animate-fade-in-up">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  Console Output
                </h3>
                {output.status && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="px-2 py-1 rounded bg-slate-800 text-slate-400 border border-slate-700">Time: {output.time}s</span>
                    <span className="px-2 py-1 rounded bg-slate-800 text-slate-400 border border-slate-700">Mem: {output.memory}KB</span>
                  </div>
                )}
              </div>

              {output.error ? (
                <div className="text-red-400 text-sm font-mono whitespace-pre-wrap bg-red-900/10 p-3 rounded-lg border border-red-500/20">
                  {output.error}
                </div>
              ) : (
                <div className="space-y-3">
                  {output.stdout && (
                    <div>
                      <h4 className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Standard Output</h4>
                      <pre className="text-sm font-mono text-slate-300 whitespace-pre-wrap bg-slate-950 p-3 rounded-lg border border-slate-800">
                        {output.stdout}
                      </pre>
                    </div>
                  )}
                  {output.stderr && (
                    <div>
                      <h4 className="text-xs font-medium text-red-400 mb-1 uppercase tracking-wider">Error Output</h4>
                      <pre className="text-sm font-mono text-red-300 whitespace-pre-wrap bg-red-900/10 p-3 rounded-lg border border-red-500/20">
                        {output.stderr}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side - AI Hint Panel */}
        <div className="w-96 border-l border-slate-800 bg-slate-900 p-4 overflow-y-auto">
          <AIHintPanel
            code={code}
            language={language}
            assignmentId={assignmentId}
            onHintRequest={(data) => {
              console.log('Hint received:', data);
            }}
          />
        </div>
      </div>

      {/* Assignment Description (Collapsible) */}
      {assignment && (
        <div className="fixed bottom-6 right-6 max-w-md z-50">
          <details className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl group">
            <summary className="px-4 py-3 cursor-pointer font-medium text-slate-300 hover:text-white hover:bg-slate-750 rounded-xl transition-colors list-none flex items-center justify-between">
              <span>Problem Description</span>
              <svg className="w-5 h-5 transform group-open:rotate-180 transition-transform text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-4 py-4 border-t border-slate-700 max-h-96 overflow-y-auto prose prose-invert prose-sm">
              <p className="text-slate-300 whitespace-pre-wrap">
                {assignment.description}
              </p>
            </div>
          </details>
        </div>
      )}

      {/* Submission Results Modal */}
      {submissionResult && (
        <SubmissionResults
          submission={submissionResult}
          onClose={() => setSubmissionResult(null)}
        />
      )}
    </div>
  );
}

export default function Editor() {
  return (
    <ProtectedRoute>
      <EditorPage />
    </ProtectedRoute>
  );
}
