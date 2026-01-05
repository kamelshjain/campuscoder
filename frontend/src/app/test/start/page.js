'use client';

import TestStart from '@/components/TestStart';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function TestStartPage() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <TestStart />
      </div>
    </ProtectedRoute>
  );
}
