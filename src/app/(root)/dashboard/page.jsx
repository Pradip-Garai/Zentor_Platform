"use client";

import React, { Suspense, useState, useEffect } from "react";
import ProtectedRoute from "@/components/protected-route";
import { useSearchParams, useRouter } from "next/navigation";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { LoadingScreen } from "@/components/ui/loading-screen";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  getDashboardData,
  ensureDashboardCollections,
  validateUserCollections,
  refreshAssessmentData,
} from "@/lib/dashboard";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { toast } from "sonner";
import { DataDebugPanel } from "@/components/data-debug-panel";
import { LearningProgress } from "@/components/learning-progress";
import IndustryInsightView from "@/components/IndustryInsight-view";

const DashboardContent = () => {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          setLoading(true);

          // Ensure dashboard collections exist for the user
          await ensureDashboardCollections(user.uid);

          // Fetch real data from Firebase
          let dashData;
          try {
            dashData = await getDashboardData(user.uid);
            console.log("Dashboard data fetched successfully:", dashData);

            // Check if assessment data needs refreshing (score is 0 but has completed assessments)
            if (
              dashData.assessmentScores.bestScore === 0 &&
              dashData.progressTopics.find(
                (t) => t.label === "First Assessment Completed"
              )?.completed
            ) {
              console.log(
                "Assessment data inconsistency detected, refreshing..."
              );
              try {
                const refreshedStats = await refreshAssessmentData(user.uid);
                if (refreshedStats) {
                  // Update the dashboard data with refreshed assessment stats
                  dashData.assessmentScores = {
                    bestScore: refreshedStats.overall.bestScore,
                    recentScores: refreshedStats.overall.recentScores.map(
                      (score) => ({
                        date: score.timestamp.split("T")[0],
                        score: score.score,
                      })
                    ),
                    average: refreshedStats.overall.average,
                    attempts: refreshedStats.overall.totalAttempts,
                    goal: dashData.assessmentScores.goal,
                    detailedStats: refreshedStats.byAssessment,
                  };
                  console.log(
                    "Assessment data refreshed successfully:",
                    dashData.assessmentScores
                  );
                }
              } catch (refreshError) {
                console.error(
                  "Error refreshing assessment data:",
                  refreshError
                );
              }
            }
          } catch (fetchError) {
            console.error("Error fetching dashboard data:", fetchError);

            // Try one more time with a fresh call to ensure collections exist
            try {
              await ensureDashboardCollections(user.uid);
              // Try a second time to get the dashboard data
              dashData = await getDashboardData(user.uid);
              console.log("Dashboard data fetched on second attempt");
            } catch (secondError) {
              console.error(
                "Error on second attempt to fetch dashboard data:",
                secondError
              );
              // Don't set dashData here - we'll show the error message
              setError(
                "Failed to load dashboard data from the server. Please try again later."
              );
              toast({
                title: "Error",
                description:
                  "Could not retrieve your dashboard data from the database",
                variant: "destructive",
                duration: 5000,
              });
              // Return early to avoid setting dashData to null/undefined values
              setLoading(false);
              return;
            }
          }

          setDashboardData(dashData);
        } catch (err) {
          console.error("Error setting up dashboard:", err);
          setError("Failed to load dashboard data. Please try again later.");
          toast({
            title: "Error",
            description: "Failed to load dashboard data",
            variant: "destructive",
          });
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
        router.push("/auth/login");
      }
    });

    return () => unsubscribe();
  }, [auth, router]);

  if (loading) return <LoadingScreen message="Loading your dashboard..." />;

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

  if (!dashboardData) {
    return (
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Alert>
          <AlertTitle>No Data Available</AlertTitle>
          <AlertDescription>
            We couldn't load your dashboard data. Please try refreshing the
            page.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const {
    progressTopics,
    analytics,
    assessmentScores,
    recentActivity,
    industryInsights,
  } = dashboardData;

  // Function to handle refreshing assessment data
  const handleRefreshAssessments = async () => {
    if (!auth.currentUser) {
      toast({
        title: "Error",
        description: "You must be logged in to refresh assessment data.",
        variant: "destructive",
      });
      return;
    }

    setIsRefreshing(true);
    try {
      const refreshedStats = await refreshAssessmentData(auth.currentUser.uid);
      if (refreshedStats) {
        // Update the dashboard data with refreshed stats
        setDashboardData((prevData) => ({
          ...prevData,
          assessmentScores: {
            bestScore: refreshedStats.overall.bestScore,
            recentScores: refreshedStats.overall.recentScores.map((score) => ({
              date: score.timestamp.split("T")[0],
              score: score.score,
            })),
            average: refreshedStats.overall.average,
            attempts: refreshedStats.overall.totalAttempts,
            goal: prevData.assessmentScores.goal,
            detailedStats: refreshedStats.byAssessment,
          },
          progressTopics: prevData.progressTopics.map((topic) =>
            topic.label === "First Assessment Completed"
              ? {
                  ...topic,
                  completed: refreshedStats.overall.totalAttempts > 0,
                }
              : topic
          ),
        }));

        toast({
          title: "Success",
          description: "Assessment data refreshed successfully.",
        });
      }
    } catch (error) {
      console.error("Error refreshing assessment data:", error);
      toast({
        title: "Error",
        description: "Failed to refresh assessment data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="relative min-h-screen mt-6 w-full overflow-hidden flex flex-col items-center justify-start bg-black/80">
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12 relative z-10">
        {urlError === "admin-access-denied" && (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Access Denied</AlertTitle>
            <AlertDescription>
              You do not have permission to access admin pages.
            </AlertDescription>
          </Alert>
        )}

        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between bg-black/80 gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-white text-transparent bg-clip-text mb-2 drop-shadow-lg">
              Welcome to Your Dashboard
            </h1>
            <p className="text-lg text-gray-300 max-w-4xl">
              Accelerate your career with Zentor. Access your tools, progress,
              and insights in one place.
            </p>
          </div>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-8">
          <LearningProgress
            topics={progressTopics?.map((topic) => topic.label) || []}
            learningProgress={dashboardData.learningProgress}
            learningPath={
              Array.isArray(analytics?.learningPath)
                ? analytics.learningPath
                : []
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="insight">
                  📊
                </span>{" "}
                Analytics & Insights
              </CardTitle>
              <CardDescription>
                Personalized insights for your growth
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-300 mb-3">
                Active Days:{" "}
                <span className="font-bold text-blue-400">
                  {analytics.activeDays}
                </span>{" "}
                | Streak:{" "}
                <span className="font-bold text-green-400">
                  {analytics.streak} days
                </span>
              </div>
              <div className="mb-3">
                Feedback:{" "}
                <span className="text-white text-sm">{analytics.feedback}</span>
              </div>
              <div className="mb-3">
                Recommended for you:
                <ul className="list-disc list-inside text-blue-300 text-sm">
                  {analytics.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <span role="img" aria-label="assessment">
                    📝
                  </span>{" "}
                  Assessment Scores
                </CardTitle>
                <CardDescription>
                  Your recent performance & progress
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshAssessments}
                disabled={isRefreshing}
              >
                {isRefreshing ? (
                  <>
                    <span className="mr-1">Refreshing</span>
                    <div className="h-3 w-3 rounded-full border border-current border-t-transparent animate-spin"></div>
                  </>
                ) : (
                  "Refresh Data"
                )}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-300 mb-2">
                Best Score:{" "}
                <span className="font-bold text-green-400">
                  {assessmentScores.bestScore}
                </span>
              </div>
              <div className="text-sm text-gray-300 mb-2">
                Average:{" "}
                <span className="font-bold text-blue-400">
                  {assessmentScores.average}
                </span>
              </div>
              <div className="text-sm text-gray-300 mb-2">
                Attempts:{" "}
                <span className="font-bold text-yellow-400">
                  {assessmentScores.attempts}
                </span>
              </div>
              <div className="text-sm text-gray-300 mb-2">
                Goal:{" "}
                <span className="font-bold text-purple-400">
                  {assessmentScores.goal}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                <div
                  className="bg-gradient-to-r from-green-400 to-purple-400 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      (assessmentScores.bestScore / assessmentScores.goal) *
                        100,
                      100
                    )}%`,
                  }}
                ></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="activity">
                  🕒
                </span>{" "}
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest actions</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-gray-700">
                {recentActivity.map((item, idx) => (
                  <li key={idx} className="py-2 flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="text-white text-sm">{item.action}</span>
                      <Badge variant="outline">{item.category}</Badge>
                    </div>
                    <span className="text-xs text-gray-400">
                      {item.date} • {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <IndustryInsightView
            insights={industryInsights}
            onRefresh={async () => {
              if (auth.currentUser) {
                setIsRefreshing(true);
                try {
                  // Import the refreshIndustryInsights function
                  const { refreshIndustryInsights } = await import(
                    "@/lib/dashboard"
                  );

                  // Refresh industry insights data
                  const freshInsights = await refreshIndustryInsights();

                  // Update just the industry insights in the dashboard data
                  setDashboardData((prevData) => ({
                    ...prevData,
                    industryInsights: freshInsights,
                  }));

                  toast({
                    title: "Success",
                    description: "Industry insights updated successfully",
                    variant: "success",
                  });
                } catch (error) {
                  console.error("Error refreshing insights:", error);
                  toast({
                    title: "Error",
                    description: "Failed to refresh industry insights",
                    variant: "destructive",
                  });
                } finally {
                  setIsRefreshing(false);
                }
              }
            }}
            isRefreshing={isRefreshing}
          />
        </div>

        <div className="flex flex-col items-center mt-10">
          <p className="text-gray-400 mb-2">Need help or have questions?</p>
          <Link href="/contact">
            <Button variant="outline">Contact Support</Button>
          </Link>
        </div>

        {process.env.NODE_ENV !== "production" && <DataDebugPanel />}
      </div>
    </div>
  );
};

const DashboardLoader = () => <LoadingScreen message="Loading dashboard..." />;

const Dashboard = () => (
  <Suspense fallback={<DashboardLoader />}>
    <DashboardContent />
  </Suspense>
);

const ProtectedDashboard = () => (
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
);

export default ProtectedDashboard;
