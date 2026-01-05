'use client';

import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

const LANGUAGES = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'cpp', name: 'C++' }
];

const AUTO_SAVE_INTERVAL = 30000; // 30 seconds

export default function CodeEditor({
  initialCode = '',
  code: controlledCode, // Add support for controlled mode
  initialLanguage = 'javascript',
  onSave,
  onExecute,
  onChange,
  assignmentId,
  readOnly = false,
  testCases = []
}) {
  const [code, setCode] = useState(controlledCode !== undefined ? controlledCode : initialCode);
  const [language, setLanguage] = useState(initialLanguage);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');
  const autoSaveTimerRef = useRef(null);
  const hasUnsavedChanges = useRef(false);

  // Sync with controlled prop
  useEffect(() => {
    if (controlledCode !== undefined) {
      setCode(controlledCode);
    }
  }, [controlledCode]);

  // Auto-save functionality
  useEffect(() => {
    if (readOnly || !onSave) return;

    const autoSave = async () => {
      if (!hasUnsavedChanges.current) return;

      try {
        await onSave({ code, language, assignmentId });
        hasUnsavedChanges.current = false;
        setLastSaved(new Date());
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    };

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearInterval(autoSaveTimerRef.current);
    }

    // Set up auto-save interval
    autoSaveTimerRef.current = setInterval(() => {
      autoSave();
    }, AUTO_SAVE_INTERVAL);

    // Cleanup on unmount
    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
      }
    };
  }, [code, language, readOnly, onSave, assignmentId]);



  const handleManualSave = async () => {
    if (!onSave || readOnly) return;

    setIsSaving(true);
    try {
      await onSave({ code, language, assignmentId });
      hasUnsavedChanges.current = false;
      setLastSaved(new Date());
    } catch (error) {
      console.error('Manual save failed:', error);
      alert('Failed to save code. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExecute = async () => {
    if (!onExecute) return;

    setIsExecuting(true);
    try {
      await onExecute({ code, language });
    } catch (error) {
      console.error('Execution failed:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleEditorChange = (value) => {
    const newCode = value || '';
    setCode(newCode);
    hasUnsavedChanges.current = true;

    // Notify parent of code change
    if (onChange) {
      onChange({ code: newCode, language });
    }
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    hasUnsavedChanges.current = true;

    // Notify parent of language change
    if (onChange) {
      onChange({ code, language: newLang });
    }
  };

  const formatLastSaved = () => {
    if (!lastSaved) return '';
    const now = new Date();
    const diff = Math.floor((now - lastSaved) / 1000);

    if (diff < 60) return 'Saved just now';
    if (diff < 3600) return `Saved ${Math.floor(diff / 60)} min ago`;
    return `Saved at ${lastSaved.toLocaleTimeString()}`;
  };

  const visibleTestCases = testCases.filter(tc => !tc.is_hidden);

  return (
    <div className="flex flex-col h-full border border-gray-300 rounded-lg overflow-hidden bg-slate-900">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-slate-800 px-4 py-2 border-b border-slate-700">
        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="language-select" className="text-sm font-medium text-slate-300">
              Language:
            </label>
            <select
              id="language-select"
              value={language}
              onChange={handleLanguageChange}
              disabled={readOnly}
              className="px-3 py-1 bg-slate-700 border border-slate-600 rounded-md text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Last Saved Indicator */}
          {lastSaved && (
            <span className="text-xs text-slate-400">
              {formatLastSaved()}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {onSave && !readOnly && (
            <button
              onClick={handleManualSave}
              disabled={isSaving}
              className="px-4 py-1 bg-slate-600 text-white rounded-md text-sm font-medium hover:bg-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          )}

          {onExecute && (
            <button
              onClick={handleExecute}
              disabled={isExecuting || readOnly}
              className="px-4 py-1 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isExecuting ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Executing...
                </>
              ) : (
                'Run Code'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 bg-slate-800">
        <button
          className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'editor'
            ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-700/50'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'
            }`}
          onClick={() => setActiveTab('editor')}
        >
          Code Editor
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'testcases'
            ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-700/50'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'
            }`}
          onClick={() => setActiveTab('testcases')}
        >
          Test Cases ({visibleTestCases.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 relative">
        {activeTab === 'editor' && (
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleEditorChange}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              readOnly: readOnly,
              wordWrap: 'on',
              padding: { top: 16, bottom: 16 }
            }}
          />
        )}

        {activeTab === 'testcases' && (
          <div className="absolute inset-0 overflow-y-auto p-4 bg-slate-900">
            <div className="space-y-4">
              {visibleTestCases.length > 0 ? (
                visibleTestCases.map((tc, index) => (
                  <div key={index} className="bg-slate-800 rounded-lg border border-slate-700 p-4">
                    <h4 className="text-sm font-semibold text-slate-300 mb-3">Test Case {index + 1}</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">Input</label>
                        <pre className="bg-slate-950 p-3 rounded border border-slate-700 text-slate-300 font-mono text-sm whitespace-pre-wrap">
                          {tc.input}
                        </pre>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1">Expected Output</label>
                        <pre className="bg-slate-950 p-3 rounded border border-slate-700 text-slate-300 font-mono text-sm whitespace-pre-wrap">
                          {tc.expected_output}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-slate-500 py-8">
                  No visible test cases available for this problem.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
