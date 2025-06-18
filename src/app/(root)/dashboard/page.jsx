import React from 'react'
import ProtectedRoute from '@/components/protected-route'

const Dashboard = () => {
  return (
    <div>Dashboard</div>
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