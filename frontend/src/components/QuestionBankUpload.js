'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function QuestionBankUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    // Validate file type
    if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls')) {
      setError('Please select an Excel file (.xlsx or .xls)');
      setFile(null);
      return;
    }

    // Validate file size (5MB limit)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('Step 1: Getting auth token...');
      // Get auth token from Supabase
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        throw new Error('Not authenticated. Please log in again.');
      }

      const token = session.access_token;
      console.log('Step 2: Token obtained, preparing upload...');

      // Create FormData
      const formData = new FormData();
      formData.append('file', file);
      console.log('Step 3: FormData created, file size:', file.size, 'bytes');

      // Send to backend with timeout
      console.log('Step 4: Sending request to backend...');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('Request timed out after 2 minutes');
        controller.abort();
      }, 120000); // 2 minute timeout
      
      const response = await fetch('http://localhost:4000/api/questions/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Step 5: Response received, status:', response.status);

      const data = await response.json();
      console.log('Step 6: Response data:', data);

      if (!response.ok) {
        // Handle parse errors
        if (data.errors && Array.isArray(data.errors)) {
          setResult({
            success: false,
            questions_parsed: data.questions_parsed || 0,
            errors: data.errors
          });
        } else {
          const errorMsg = data.error || data.details || `Upload failed (${response.status})`;
          throw new Error(errorMsg);
        }
      } else {
        setResult({
          success: true,
          questions_created: data.questions_created,
          questions: data.questions
        });
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('question-file-input');
        if (fileInput) fileInput.value = '';
        
        // Call success callback if provided
        if (onUploadSuccess) {
          onUploadSuccess(data);
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Upload timed out. The file may be too large or the server is slow. Try with a smaller file.');
      } else {
        setError(err.message || 'Upload failed');
      }
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    // Create a sample CSV template
    const csvContent = `title,question,difficulty_level,language,test_input,expected_output,hidden_testcases
FizzBuzz,Write a function that prints numbers 1 to n. For multiples of 3 print Fizz and for multiples of 5 print Buzz,easy,javascript,15,1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz,30|1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 16 17 Fizz 19 Buzz Fizz 22 23 Fizz Buzz 26 Fizz 28 29 FizzBuzz
Sum Array,Write a function that returns the sum of all numbers in an array,easy,python,"[1, 2, 3, 4, 5]",15,"[10, 20, 30]|60;[-5, 5, 10]|10"
Reverse String,Write a function that reverses a string,easy,javascript,hello,olleh,world|dlrow;Campus Coder|redoC supmaC`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'question-bank-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Upload Questions from Excel</h2>
      
      <div className="mb-4">
        <p className="text-gray-600 mb-2">
          Upload an Excel file (.xlsx) with columns: title, question, difficulty_level, language, test_input, expected_output, hidden_testcases
        </p>
        <button
          onClick={downloadTemplate}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Download CSV Template
        </button>
      </div>

      {/* Drag and Drop Area */}
      <div
        className={`mb-4 border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 bg-gray-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="space-y-2">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="text-gray-600">
            <label
              htmlFor="question-file-input"
              className="cursor-pointer text-blue-600 hover:text-blue-800 font-medium"
            >
              Click to upload
            </label>
            {' '}or drag and drop
          </div>
          <p className="text-xs text-gray-500">Excel files only (max 5MB)</p>
        </div>
        <input
          id="question-file-input"
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="hidden"
          disabled={loading}
        />
      </div>

      {file && (
        <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg
                className="h-5 w-5 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-gray-700">{file.name}</p>
                <p className="text-xs text-gray-500">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="text-red-600 hover:text-red-800 text-sm"
              disabled={loading}
            >
              Remove
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Uploading... Please wait, this may take a minute for large files.
          </span>
        ) : (
          'Upload Questions'
        )}
      </button>
      
      {loading && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-blue-800 text-sm">
            ⏳ Processing your file... Large files with many questions may take 1-2 minutes.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 font-medium">Error</p>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {result && result.success && (
        <div className="mt-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-md mb-4">
            <p className="text-green-800 font-medium">✅ Upload Successful!</p>
            <p className="text-green-700 text-sm mt-1">
              {result.questions_created} question(s) added to the question bank
            </p>
          </div>

          {/* Show uploaded questions */}
          {result.questions && result.questions.length > 0 && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Uploaded Questions</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {result.questions.map((q, index) => (
                  <div key={q.id} className="p-4 border-b border-gray-200 hover:bg-gray-50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                          <h4 className="font-semibold text-gray-900">{q.title}</h4>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{q.question}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        q.difficulty_level === 'easy' ? 'bg-green-100 text-green-800' :
                        q.difficulty_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {q.difficulty_level}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {q.language}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {q.test_cases?.visible?.length || 0} visible tests
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {q.test_cases?.hidden?.length || 0} hidden tests
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {result && !result.success && result.errors && (
        <div className="mt-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-yellow-800 font-medium mb-2">
              Upload completed with errors
            </p>
            <p className="text-yellow-700 text-sm mb-3">
              {result.questions_parsed} question(s) parsed successfully, but there were validation errors:
            </p>
            <div className="max-h-60 overflow-y-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-yellow-300">
                    <th className="text-left py-2 px-2">Row</th>
                    <th className="text-left py-2 px-2">Field</th>
                    <th className="text-left py-2 px-2">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {result.errors.map((err, idx) => (
                    <tr key={idx} className="border-b border-yellow-200">
                      <td className="py-2 px-2">{err.row}</td>
                      <td className="py-2 px-2">{err.field}</td>
                      <td className="py-2 px-2 text-red-600">{err.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
