"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AdminProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!loading && user) {
        try {
          // Check admin status from Firestore
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists() && userSnap.data().isAdmin) {
            setIsAdmin(true);
          } else {
            // Redirect to dashboard if not admin
            router.push("/dashboard?error=admin-access-denied");
          }
        } catch (error) {
          console.error("Error checking admin status:", error);
          router.push("/dashboard?error=admin-access-error");
        } finally {
          setIsChecking(false);
        }
      } else if (!loading && !user) {
        // If not authenticated at all, redirect to admin login
        router.push("/admin-login");
        setIsChecking(false);
      }
    };

    checkAdminStatus();
  }, [user, loading, router]);

  // Show loading state while checking authentication
  if (loading || isChecking) {
    return <LoadingScreen message="Verifying admin access..." />;
  }

  // If authenticated and is admin, render children
  return isAdmin ? <>{children}</> : null;
}
