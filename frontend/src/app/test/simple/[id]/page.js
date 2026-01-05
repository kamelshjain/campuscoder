'use client';

import { use } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import TimedTest from '@/components/TimedTest';

export default function SimpleTestPage({ params }) {
  const resolvedParams = use(params);
  
  return (
    <ProtectedRoute>
      <TimedTest testId={resolvedParams.id} />
    </ProtectedRoute>
  );
}
