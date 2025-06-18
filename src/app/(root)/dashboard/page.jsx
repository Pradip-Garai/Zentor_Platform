'use client';

import React from 'react'
import ProtectedRoute from '@/components/protected-route'
import { useSearchParams } from 'next/navigation'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'

const Dashboard = () => {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  
  return (
    <div className="flex container justify-center items-center min-h-screen mx-auto px-4 py-8 w-90 -mt-20">
      {error === 'admin-access-denied' && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have permission to access admin pages. Admin access is restricted to authorized personnel only.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

const ProtectedDashboard = () => {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
};

export default ProtectedDashboard