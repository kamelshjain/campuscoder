'use client';

import { useState } from 'react';

export default function StudentImport() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls')) {
        setError('Please select an Excel file (.xlsx or .xls)');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError(null);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64Data = e.target.result.split(',')[1];

          // Get auth token
          const token = localStorage.getItem('access_token');
          if (!token) {
            throw new Error('Not authenticated');
          }

          // Send to backend
          const response = await fetch('http://localhost:4000/api/students/import', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              fileData: base64Data
            })
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Import failed');
          }

          setResult(data.result);
          setFile(null);
          // Reset file input
          document.getElementById('file-input').value = '';
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read file');
        setLoading(false);
      };

      reader.readAsDataURL(file);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    // Create a sample CSV template
    const csvContent = 'name,email,college\nJohn Doe,john.doe@example.com,MIT\nJane Smith,jane.smith@example.com,Stanford';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student-roster-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Import Students from Excel</h2>
      
      <div className="mb-4">
        <p className="text-gray-600 mb-2">
          Upload an Excel file (.xlsx) with columns: name, email, college
        </p>
        <button
          onClick={downloadTemplate}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Download CSV Template
        </button>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Excel File
        </label>
        <input
          id="file-input"
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
          disabled={loading}
        />
      </div>

      {file && (
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p className="text-sm text-gray-700">
            Selected file: <span className="font-medium">{file.name}</span>
          </p>
        </div>
      )}

      <button
        onClick={handleImport}
        disabled={!file || loading}
        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Importing...' : 'Import Students'}
      </button>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 font-medium">Error</p>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-md mb-4">
            <p className="text-green-800 font-medium">Import Complete</p>
            <div className="mt-2 text-sm text-green-700">
              <p>Total rows: {result.total}</p>
              <p>Successfully imported: {result.success}</p>
              <p>Failed: {result.failed}</p>
            </div>
          </div>

          {result.errors && result.errors.length > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-yellow-800 font-medium mb-2">Errors ({result.errors.length})</p>
              <div className="max-h-60 overflow-y-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-yellow-300">
                      <th className="text-left py-2 px-2">Row</th>
                      <th className="text-left py-2 px-2">Name</th>
                      <th className="text-left py-2 px-2">Email</th>
                      <th className="text-left py-2 px-2">College</th>
                      <th className="text-left py-2 px-2">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((err, idx) => (
                      <tr key={idx} className="border-b border-yellow-200">
                        <td className="py-2 px-2">{err.row}</td>
                        <td className="py-2 px-2">{err.name || '-'}</td>
                        <td className="py-2 px-2">{err.email || '-'}</td>
                        <td className="py-2 px-2">{err.college || '-'}</td>
                        <td className="py-2 px-2 text-red-600">{err.error}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
