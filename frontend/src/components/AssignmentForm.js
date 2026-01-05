'use client';

import { useState } from 'react';

export default function AssignmentForm({ onSuccess, initialData = null }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    language: initialData?.language || 'javascript',
    test_cases: initialData?.test_cases || []
  });
  const [testCase, setTestCase] = useState({
    input: '',
    expected_output: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTestCaseChange = (e) => {
    const { name, value } = e.target;
    setTestCase(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addTestCase = () => {
    if (!testCase.input || !testCase.expected_output) {
      setError('Test case must have input and expected output');
      return;
    }

    setFormData(prev => ({
      ...prev,
      test_cases: [...prev.test_cases, { ...testCase }]
    }));

    setTestCase({
      input: '',
      expected_output: '',
      description: ''
    });
    setError('');
  };

  const removeTestCase = (index) => {
    setFormData(prev => ({
      ...prev,
      test_cases: prev.test_cases.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const url = initialData
        ? `http://localhost:4000/api/assignments/${initialData.id}`
        : 'http://localhost:4000/api/assignments';
      
      const method = initialData ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save assignment');
      }

      const assignment = await response.json();
      
      if (onSuccess) {
        onSuccess(assignment);
      }

      // Reset form if creating new
      if (!initialData) {
        setFormData({
          title: '',
          description: '',
          language: 'javascript',
          test_cases: []
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Assignment Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., Two Sum Problem"
        />
      </div>

      <div>
        <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">
          Programming Language *
        </label>
        <select
          id="language"
          name="language"
          value={formData.language}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {languages.map(lang => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Problem Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Describe the problem, requirements, and any constraints..."
        />
      </div>

      <div className="border-t pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Test Cases</h3>
        
        {formData.test_cases.length > 0 && (
          <div className="space-y-3 mb-4">
            {formData.test_cases.map((tc, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-md">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-700">Test Case {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeTestCase(index)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
                {tc.description && (
                  <p className="text-sm text-gray-600 mb-2">{tc.description}</p>
                )}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Input:</span>
                    <pre className="mt-1 bg-white p-2 rounded border">{tc.input}</pre>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Expected Output:</span>
                    <pre className="mt-1 bg-white p-2 rounded border">{tc.expected_output}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-blue-50 p-4 rounded-md space-y-3">
          <h4 className="font-medium text-gray-700">Add Test Case</h4>
          
          <div>
            <label htmlFor="tc-description" className="block text-sm font-medium text-gray-700 mb-1">
              Description (optional)
            </label>
            <input
              type="text"
              id="tc-description"
              name="description"
              value={testCase.description}
              onChange={handleTestCaseChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Basic test case"
            />
          </div>

          <div>
            <label htmlFor="tc-input" className="block text-sm font-medium text-gray-700 mb-1">
              Input *
            </label>
            <textarea
              id="tc-input"
              name="input"
              value={testCase.input}
              onChange={handleTestCaseChange}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Test input"
            />
          </div>

          <div>
            <label htmlFor="tc-output" className="block text-sm font-medium text-gray-700 mb-1">
              Expected Output *
            </label>
            <textarea
              id="tc-output"
              name="expected_output"
              value={testCase.expected_output}
              onChange={handleTestCaseChange}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Expected output"
            />
          </div>

          <button
            type="button"
            onClick={addTestCase}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Add Test Case
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {loading ? 'Saving...' : (initialData ? 'Update Assignment' : 'Create Assignment')}
        </button>
      </div>
    </form>
  );
}
