'use client';

import { useState, useEffect } from 'react';

export default function CollegeManagement({ accessToken }) {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newCollegeName, setNewCollegeName] = useState('');
  const [editingCollege, setEditingCollege] = useState(null);
  const [editName, setEditName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${apiUrl}/api/colleges`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to fetch colleges');
        return;
      }

      setColleges(data.colleges || []);
    } catch (err) {
      setError('Failed to load colleges');
      console.error('Fetch colleges error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollege = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!newCollegeName.trim()) {
      setError('College name is required');
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/colleges`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ name: newCollegeName.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create college');
        setSubmitting(false);
        return;
      }

      setSuccess('College created successfully');
      setNewCollegeName('');
      fetchColleges();
    } catch (err) {
      setError('Failed to create college');
      console.error('Create college error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCollege = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!editName.trim()) {
      setError('College name is required');
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/colleges/${editingCollege.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ name: editName.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to update college');
        setSubmitting(false);
        return;
      }

      setSuccess('College updated successfully');
      setEditingCollege(null);
      setEditName('');
      fetchColleges();
    } catch (err) {
      setError('Failed to update college');
      console.error('Update college error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCollege = async (collegeId) => {
    if (!confirm('Are you sure you want to delete this college? This action cannot be undone.')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${apiUrl}/api/colleges/${collegeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to delete college');
        return;
      }

      setSuccess('College deleted successfully');
      fetchColleges();
    } catch (err) {
      setError('Failed to delete college');
      console.error('Delete college error:', err);
    }
  };

  const startEdit = (college) => {
    setEditingCollege(college);
    setEditName(college.name);
    setError('');
    setSuccess('');
  };

  const cancelEdit = () => {
    setEditingCollege(null);
    setEditName('');
    setError('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-600">Loading colleges...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">College Management</h2>
        <p className="text-gray-600 mb-6">
          Manage the list of colleges available for student registration.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      )}

      {success && (
        <div className="rounded-md bg-green-50 p-4">
          <div className="text-sm text-green-800">{success}</div>
        </div>
      )}

      {/* Create College Form */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Add New College</h3>
        <form onSubmit={handleCreateCollege} className="flex gap-4">
          <input
            type="text"
            value={newCollegeName}
            onChange={(e) => setNewCollegeName(e.target.value)}
            placeholder="Enter college name"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Adding...' : 'Add College'}
          </button>
        </form>
      </div>

      {/* Colleges List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Existing Colleges</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {colleges.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No colleges found. Add your first college above.
            </div>
          ) : (
            colleges.map((college) => (
              <div key={college.id} className="px-6 py-4">
                {editingCollege?.id === college.id ? (
                  <form onSubmit={handleUpdateCollege} className="flex gap-4 items-center">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-base font-medium text-gray-900">{college.name}</h4>
                      <p className="text-sm text-gray-500">
                        Created: {new Date(college.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(college)}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCollege(college.id)}
                        className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
