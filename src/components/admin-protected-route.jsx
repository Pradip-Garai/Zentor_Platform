'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const ADMIN_EMAIL = "zentor2026@gmail.com";

export default function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // If not authenticated at all, redirect to admin login
        router.push('/admin-login');
      } else if (user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        // If authenticated but not admin, redirect to regular dashboard with error message
        router.push('/dashboard?error=admin-access-denied');
      }
    }
  }, [user, loading, router]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-t-red-500 border-r-transparent border-b-red-500 border-l-transparent animate-spin"></div>
          <p className="text-gray-400">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Check if user is admin
  const isAdmin = user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // If authenticated and is admin, render children
  return isAdmin ? <>{children}</> : null;
}
