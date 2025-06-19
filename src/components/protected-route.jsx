'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, requireProfile = true }) {
  const { user, loading, isProfileComplete, checkProfileCompletion } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndProfile = async () => {
      // If not authenticated, redirect to sign in
      if (!loading && !user) {
        router.push('/auth/signin');
        return;
      }

      // If user is authenticated but we need to check profile completion
      if (user && requireProfile) {
        const profileComplete = await checkProfileCompletion(user.uid);
        
        // If profile is not complete, redirect to onboarding
        if (!profileComplete) {
          router.push('/onboarding');
        }
      }
    };

    checkAuthAndProfile();
  }, [user, loading, router, requireProfile, checkProfileCompletion]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-full border-4 border-t-primary border-r-transparent border-b-primary border-l-transparent animate-spin"></div>
          <p className="text-gray-400">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If authenticated, render children
  return user ? <>{children}</> : null;
}
