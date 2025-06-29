"use client";

import { useState, Suspense, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Separator } from "@/components/ui/separator";
import { LoadingScreen } from "@/components/ui/loading-screen";

// Create a separate component to use searchParams
function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { login, signInWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await login(email, password);
      const user = userCredential.user;

      // Verify admin status from Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists() || !userSnap.data().isAdmin) {
        // If user document doesn't exist or isAdmin is not true
        setError("Access denied. Your account is not authorized as admin.");
        setLoading(false);
        return;
      }

      // If admin verification successful, proceed to dashboard
      const callbackUrl =
        searchParams.get("callbackUrl") || "/operations-dashboard";
      router.push(callbackUrl);
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Invalid credentials or not authorized as admin.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const userCredential = await signInWithGoogle();
      const user = userCredential.user;

      // Verify admin status from Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists() || !userSnap.data().isAdmin) {
        setError(
          "Access denied. Your Google account is not authorized as admin."
        );
        setGoogleLoading(false);
        return;
      }

      // If admin verification successful, proceed to dashboard
      const callbackUrl =
        searchParams.get("callbackUrl") || "/operations-dashboard";
      router.push(callbackUrl);
    } catch (err) {
      console.error("Google login error:", err);
      setError("Google login failed or not authorized as admin.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleAdminLogin}>
      {error && (
        <Alert
          variant="destructive"
          className="border-red-500/50 bg-red-900/20"
        >
          <AlertTitle className="text-red-400">Access Denied</AlertTitle>
          <AlertDescription className="text-red-300">{error}</AlertDescription>
        </Alert>
      )}
      <div>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        />
      </div>
      <div>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />
      </div>
      <Button
        type="submit"
        className="w-full mt-6 bg-red-600/80 hover:bg-red-700/70 text-white"
        disabled={loading || googleLoading}
      >
        {loading ? "Logging in..." : "Login as Admin"}
      </Button>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <Separator className="w-full border-gray-600" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-black px-2 text-xs text-gray-400">OR</span>
        </div>
      </div>

      <Button
        type="button"
        onClick={handleGoogleLogin}
        className="w-full bg-gray-800 hover:bg-gray-700 text-white flex items-center justify-center gap-2"
        disabled={loading || googleLoading}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 186.69 190.5"
        >
          <g transform="translate(1184.583 765.171)">
            <path
              fill="#4285f4"
              d="M-1089.333-687.239v36.888h51.262c-2.251 11.863-9.006 21.908-19.137 28.662l30.913 23.986c18.011-16.625 28.402-41.044 28.402-70.052 0-6.754-.606-13.249-1.732-19.483z"
            />
            <path
              fill="#34a853"
              d="M-1142.714-651.791l-6.972 5.337-24.679 19.223h0c15.673 31.086 47.796 52.561 85.03 52.561 25.717 0 47.278-8.486 63.038-23.033l-30.913-23.986c-8.486 5.715-19.31 9.179-32.125 9.179-24.765 0-45.806-16.712-53.34-39.226z"
            />
            <path
              fill="#fbbc05"
              d="M-1174.365-712.61c-6.494 12.815-10.217 27.276-10.217 42.689s3.723 29.874 10.217 42.689c0 .086 31.693-24.592 31.693-24.592-1.905-5.715-3.031-11.776-3.031-18.098s1.126-12.383 3.031-18.098z"
            />
            <path
              fill="#ea4335"
              d="M-1089.333-727.244c14.028 0 26.497 4.849 36.455 14.201l27.276-27.276c-16.539-15.413-38.013-24.852-63.731-24.852-37.234 0-69.359 21.388-85.032 52.561l31.692 24.592c7.533-22.514 28.575-39.226 53.34-39.226z"
            />
          </g>
        </svg>
        {googleLoading ? "Logging in..." : "Login with Google"}
      </Button>
    </form>
  );
}

// Loading component that appears during suspense
function LoginFormLoader() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 bg-gray-700/50 rounded"></div>
      <div className="h-10 bg-gray-700/50 rounded"></div>
      <div className="h-10 bg-gray-700/50 rounded mt-6"></div>
      <div className="h-4 bg-gray-700/30 rounded w-1/3 mx-auto"></div>
      <div className="h-10 bg-gray-700/50 rounded"></div>
    </div>
  );
}

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  // Check if user is already logged in and is an admin
  useEffect(() => {
    async function checkAdminStatus() {
      if (!loading && user) {
        try {
          // Verify admin status from Firestore
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists() && userSnap.data().isAdmin) {
            // User is already logged in and is an admin - redirect to dashboard
            router.push("/operations-dashboard");
          }
        } catch (err) {
          console.error("Error checking admin status:", err);
        } finally {
          setCheckingAdmin(false);
        }
      } else if (!loading) {
        setCheckingAdmin(false);
      }
    }

    checkAdminStatus();
  }, [user, loading, router]);

  // Show loading state while checking authentication and admin status
  if (loading || checkingAdmin) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black/70 p-4">
      <Card className="w-full max-w-md border border-red-800/50 bg-background/60 backdrop-blur-sm shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white mb-2">
            Admin Login
          </CardTitle>
          <p className="text-red-400 text-sm">
            Restricted Area - Authorized Personnel Only
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <Suspense fallback={<LoginFormLoader />}>
            <AdminLoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
