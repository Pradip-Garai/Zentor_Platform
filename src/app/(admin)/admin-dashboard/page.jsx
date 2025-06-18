import React from 'react'
import AdminProtectedRoute from '@/components/admin-protected-route'
import Link from 'next/link'

const AdminDashboard = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
    </div>
  )
}

const ProtectedAdminDashboard = () => {
  return (
    <AdminProtectedRoute>
      <AdminDashboard />
    </AdminProtectedRoute>
  );
};

export default ProtectedAdminDashboard