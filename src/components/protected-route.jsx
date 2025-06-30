'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { initializeUser } from '@/lib/user-init';

export default function ProtectedRoute({ children, requireProfile = true }) {
  const { user, loading, isProfileComplete, checkProfileCompletion } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [isServerVerified, setIsServerVerified] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // First check if we have a server-side session to confirm auth state
    const verifyServerSession = async () => {
      try {
        const response = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'include',
        });
        
        const data = await response.json();
        setIsServerVerified(data.authenticated);
        return data.authenticated;
      } catch (error) {
        console.error('Error verifying server session:', error);
        return false;
      }
    };

    const checkAuthAndProfile = async () => {
      // Verify server-side session first
      const serverAuthenticated = await verifyServerSession();
      
      // If server says we're not authenticated but client thinks we are,
      // this is an inconsistent state we need to fix
      if (!serverAuthenticated && user) {
        console.warn("Auth state mismatch: Client authenticated but server not");
        // Instead of immediate redirect, try to fix the session
        try {
          if (user) {
            const idToken = await user.getIdToken(true); // Force refresh token
            
            // Try to establish session with fresh token
            const sessionResponse = await fetch('/api/auth/session', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ token: idToken }),
              credentials: 'include',
            });
            
            if (sessionResponse.ok) {
              // Session established, continue without redirect
              console.log("Successfully re-established session");
              setIsServerVerified(true);
            } else {
              // If session creation failed, redirect to sign-in
              router.push('/auth/signin');
              return;
            }
          } else {
            router.push('/auth/signin');
            return;
          }
        } catch (error) {
          console.error("Failed to re-establish session:", error);
          router.push('/auth/signin');
          return;
        }
      }

      // If not authenticated, redirect to sign in
      if (!loading && !user) {
        router.push('/auth/signin');
        return;
      }

      // Initialize user data if authenticated
      if (user) {
        try {
          await initializeUser(user.uid, {
            email: user.email,
            displayName: user.displayName || '',
            photoURL: user.photoURL || '',
          });
        } catch (error) {
          console.error("Error initializing user data:", error);
          // Continue anyway - we don't want to block the user
        }
      }

      // If user is authenticated but we need to check profile completion
      if (user && requireProfile) {
        // Use in-memory profile completion status if available
        if (user.profileCompleted) {
          setIsChecking(false);
          return;
        }
        
        const profileComplete = await checkProfileCompletion(user.uid);
        
        // If profile is not complete, redirect to onboarding
        if (!profileComplete) {
          router.push('/onboarding');
          return;
        }
      }
      
      setIsChecking(false);
    };

    // If loading is done, check auth and profile
    if (!loading) {
      checkAuthAndProfile();
    }
  }, [user, loading, router, requireProfile, checkProfileCompletion]);
  // Show loading state while checking authentication
  if (loading || isChecking) {
    return <LoadingScreen message="Verifying authentication..." />;
  }

  // If authenticated, render children
  return user ? <>{children}</> : null;
}
