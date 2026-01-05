'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import AssignmentForm from '@/components/AssignmentForm';
import AssignmentList from '@/components/AssignmentList';

function InstructorAssignmentsPage() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = (assignment) => {
    setShowForm(false);
    setRefreshKey(prev => prev + 1); // Trigger refresh of assignment list
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assignment Management</h1>
          <p className="text-gray-600">Create and manage coding assignments for students</p>
        </div>

        <div className="mb-6 flex gap-4">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            {showForm ? 'Hide Form' : 'Create New Assignment'}
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            Back to Dashboard
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Assignment</h2>
            <AssignmentForm onSuccess={handleSuccess} />
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">All Assignments</h2>
          <AssignmentList key={refreshKey} />
        </div>
      </div>
    </div>
  );
}

export default function InstructorAssignments() {
  return (
    <ProtectedRoute>
      <InstructorAssignmentsPage />
    </ProtectedRoute>
  );
}
