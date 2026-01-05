'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import PerformanceTrends from '@/components/PerformanceTrends';

export default function PerformanceTrendsPage() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="min-h-screen bg-gray-50 py-8">
        <PerformanceTrends />
      </div>
    </ProtectedRoute>
  );
}
