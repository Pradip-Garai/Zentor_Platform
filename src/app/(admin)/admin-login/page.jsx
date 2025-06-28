"use client";

import { useState, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const ADMIN_EMAIL = "zentor2k26@gmail.com"; // Fixed the typo (was .comm)

// Create a separate component to use searchParams
function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); 
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    // Check if the email is the admin email
    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setError("Access denied. Only admin can login here.");
      setLoading(false);
      return;
    }
    
    try {
      const userCredential = await login(email, password);
      const user = userCredential.user;

      // Verify admin status from Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists() || !userSnap.data().isAdmin) {
        // If user document doesn't exist or isAdmin is not true
        setError("Access denied. Your account is not authorized as admin.");
        // Optionally log out the user from Firebase Auth if they shouldn't be logged in at all
        // await logout(); // Assuming logout is available from useAuth
        setLoading(false);
        return;
      }

      // If admin verification successful, proceed to dashboard
      const callbackUrl = searchParams.get('callbackUrl') || '/operations-dashboard';
      router.push(callbackUrl);
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Invalid credentials or not authorized as admin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleAdminLogin}>
      {error && (
        <Alert variant="destructive" className="border-red-500/50 bg-red-900/20">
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
      <Button type="submit" className="w-full mt-6 bg-red-600/80 hover:bg-red-700/70 text-white" disabled={loading}>
        {loading ? "Logging in..." : "Login as Admin"}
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
    </div>
  );
}

export default function AdminLogin() {
  return (
    <div className="flex min-h-screen -mt-10 items-center justify-center bg-gradient-to-br from-black to-gray-900 p-4">
      <Card className="w-full max-w-md border border-red-800/50 bg-background/60 backdrop-blur-sm shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white mb-2">
            Admin Login
          </CardTitle>
          <p className="text-red-400 text-sm">Restricted Area - Authorized Personnel Only</p>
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
