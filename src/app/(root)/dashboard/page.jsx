"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { initializeUserProgress } from "@/lib/progress-tracker";
import ProtectedRoute from "@/components/protected-route";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ProgressCard } from "@/components/ui/progress-card";
import Link from "next/link";

function DashboardContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(null);
  const router = useRouter();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          console.log("User authenticated, fetching progress for:", user.uid);
          setLoading(true);

          // Setup real-time listener for progress updates
          const progressRef = doc(db, "userProgress", user.uid);
          const progressUnsubscribe = onSnapshot(
            progressRef,
            async (snapshot) => {
              if (snapshot.exists()) {
                console.log("Progress update received:", snapshot.data());
                setProgress(snapshot.data());
              } else {
                console.log("No progress exists, initializing...");
                try {
                  const initialProgress = await initializeUserProgress(
                    user.uid
                  );
                  setProgress(initialProgress);
                } catch (initError) {
                  console.error("Failed to initialize progress:", initError);
                  setError(
                    "Failed to initialize progress: " + initError.message
                  );
                }
              }
              setLoading(false);
            },
            (error) => {
              console.error("Error in progress listener:", error);
              setError(
                "Failed to listen to progress updates: " + error.message
              );
              setLoading(false);
            }
          );

          // Return cleanup function that unsubscribes both listeners
          return () => {
            console.log("Cleaning up listeners");
            progressUnsubscribe();
          };
        } catch (error) {
          console.error("Error setting up progress listener:", error);
          setError("Failed to setup progress monitoring: " + error.message);
          setLoading(false);
        }
      } else {
        console.log("No user authenticated, redirecting to login");
        setLoading(false);
        router.push("/auth/login");
      }
    });

    return () => {
      console.log("Cleaning up auth listener");
      unsubscribe();
    };
  }, [auth, router]);

  if (loading) {
    return <LoadingScreen message="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-black via-gray-900 to-black">
      <div className="container max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text mb-4">
            Welcome to Zentor
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Track your progress and unlock your potential. Complete all tasks to
            make the most of your journey.
          </p>
        </div>

        {/* Progress Section */}
        <div className="mb-12">
          <ProgressCard progress={progress || {}} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          <Link
            href="/resource-arena/resume-cover-tools/resume-builder"
            className="w-full"
          >
            <Button
              variant="outline"
              size="lg"
              className="w-full bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/50"
            >
              Create Resume
            </Button>
          </Link>
          <Link
            href="/resource-arena/resume-cover-tools/cover-letter-generator"
            className="w-full"
          >
            <Button
              variant="outline"
              size="lg"
              className="w-full bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/50"
            >
              Generate Cover Letter
            </Button>
          </Link>
          <Link href="/resource-arena/assessment-center" className="w-full">
            <Button
              variant="outline"
              size="lg"
              className="w-full bg-green-500/10 hover:bg-green-500/20 border-green-500/50"
            >
              Take Assessment
            </Button>
          </Link>
          <Link href="/resource-arena/community-space" className="w-full">
            <Button
              variant="outline"
              size="lg"
              className="w-full bg-yellow-500/10 hover:bg-yellow-500/20 border-yellow-500/50"
            >
              Join Community
            </Button>
          </Link>
        </div>

        {/* Help Section */}
        <div className="text-center">
          <p className="text-gray-400 mb-4">
            Need assistance or have questions?
          </p>
          <Link href="/contact">
            <Button variant="outline">Contact Support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
