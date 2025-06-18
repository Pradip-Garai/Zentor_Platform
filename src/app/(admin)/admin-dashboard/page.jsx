import React from 'react'
import AdminProtectedRoute from '@/components/admin-protected-route'
import Link from 'next/link'

const AdminDashboard = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded mb-6">
        🔒 ADMIN AREA - Restricted Access
      </div>
      
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-2">User Management</h2>
          <p className="text-muted-foreground">Manage users and their permissions</p>
        </div>
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-2">Content Management</h2>
          <p className="text-muted-foreground">Manage site content and resources</p>
        </div>
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-2">Analytics</h2>
          <p className="text-muted-foreground">View site analytics and statistics</p>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Admin Tools</h2>
        <div className="space-y-2">
          <Link 
            href="/admin-test" 
            className="inline-block bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
          >
            Test Protected Admin Page
          </Link>
        </div>
      </div>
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