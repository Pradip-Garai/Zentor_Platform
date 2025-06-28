'use client';

import React, { Suspense } from 'react'
import ProtectedRoute from '@/components/protected-route'
import { useSearchParams } from 'next/navigation'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { LoadingScreen } from '@/components/ui/loading-screen'

// Component that uses searchParams
const DashboardContent = () => {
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
      <div className="flex container justify-center items-center min-h-screen mx-auto px-4 py-8 w-90 -mt-20">
        <h1>Dashboard</h1>
      </div>
    </div>
  )
}

// Loading component
const DashboardLoader = () => {
  return (
    <LoadingScreen message="Loading dashboard..." />
  )
}

const Dashboard = () => {
  return (
    <Suspense fallback={<DashboardLoader />}>
      <DashboardContent />
    </Suspense>
  )
}

const ProtectedDashboard = () => {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  )
};

export default ProtectedDashboard