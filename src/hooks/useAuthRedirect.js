'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export function useAuthRedirect() {
  const { user, loading, isProfileComplete, checkProfileCompletion } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const handleRedirect = async () => {
      if (loading) return;

      // If no user, redirect to signin
      if (!user) {
        router.push('/auth/signin');
        return;
      }

      // Check profile completion status
      const profileComplete = await checkProfileCompletion(user.uid);

      // If profile is not complete, redirect to onboarding
      // But only if we're not already on the onboarding page
      if (!profileComplete && !window.location.pathname.includes('/onboarding')) {
        router.push('/onboarding');
      }
    };

    handleRedirect();
  }, [user, loading, router, checkProfileCompletion]);

  return { user, loading, isProfileComplete };
}
