'use client';

import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import AssignmentList from '@/components/AssignmentList';

function AssignmentsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Assignments</h1>
          <p className="text-gray-600">View and work on your coding assignments</p>
        </div>

        <div className="mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <AssignmentList />
        </div>
      </div>
    </div>
  );
}

export default function Assignments() {
  return (
    <ProtectedRoute>
      <AssignmentsPage />
    </ProtectedRoute>
  );
}
