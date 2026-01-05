'use client';

import { use } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import TestResults from '@/components/TestResults';

export default function TestResultsPage({ params }) {
  const resolvedParams = use(params);
  
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <TestResults testId={resolvedParams.id} />
        </div>
      </div>
    </ProtectedRoute>
  );
}
