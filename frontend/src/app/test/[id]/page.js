'use client';

import { use } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import TimedTest from '@/components/TimedTest';

export default function TestPage({ params }) {
  const resolvedParams = use(params);
  
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <TimedTest testId={resolvedParams.id} />
    </ProtectedRoute>
  );
}
