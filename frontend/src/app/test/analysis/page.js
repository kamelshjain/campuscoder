'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import AnalysisHistory from '@/components/AnalysisHistory';

export default function AnalysisHistoryPage() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-gray-50 py-8">
        <AnalysisHistory />
      </div>
    </ProtectedRoute>
  );
}
