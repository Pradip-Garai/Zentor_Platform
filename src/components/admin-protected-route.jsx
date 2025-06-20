'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingScreen } from '@/components/ui/loading-screen';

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
    return <LoadingScreen message="Verifying admin access..." />;
  }

  // Check if user is admin
  const isAdmin = user && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // If authenticated and is admin, render children
  return isAdmin ? <>{children}</> : null;
}
