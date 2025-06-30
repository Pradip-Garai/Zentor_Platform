'use client';

import React, { Suspense, useState, useEffect } from 'react';
import ProtectedRoute from '@/components/protected-route';
import { useSearchParams, useRouter } from 'next/navigation';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getDashboardData, initializeInsights, ensureDashboardCollections, validateUserCollections } from '@/lib/dashboard';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { toast } from '@/components/ui/use-toast';
import { DataDebugPanel } from '@/components/data-debug-panel';

const DashboardContent = () => {
  const searchParams = useSearchParams();
  const urlError = searchParams.get('error');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const router = useRouter();
  const auth = getAuth();
  
  useEffect(() => {
    // Setup auth listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          setLoading(true);
          console.log("Logged in user:", user.uid);
          
          // For development, we'll use a test user if running locally
          const userId = process.env.NODE_ENV === 'development' 
            ? "test-user-123" // Use test user in development
            : user.uid;
            
          console.log("Using user ID for dashboard:", userId);
            
          // First validate if collections exist
          console.log("Validating Firebase collections...");
          const validationResult = await validateUserCollections(userId);
          console.log("Collection validation:", validationResult);
          
          // If any collection is missing, ensure they all exist
          if (Object.values(validationResult).includes(false)) {
            console.log("Some collections are missing, ensuring they exist...");
            await ensureDashboardCollections(userId);
            console.log("Collections ensured.");
          }
          
          // Now fetch dashboard data
          console.log("Fetching dashboard data...");
          const data = await getDashboardData(userId);
          console.log("Dashboard data loaded successfully");
          setDashboardData(data);
        } catch (err) {
          console.error("Error loading dashboard:", err);
          setError("Failed to load dashboard data. Please try again later.");
          toast({
            title: "Error",
            description: "Failed to load dashboard data",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
        router.push('/auth/login');
      }
    });
    
    return () => unsubscribe();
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

  if (!dashboardData) {
    return (
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Alert>
          <AlertTitle>No Data Available</AlertTitle>
          <AlertDescription>
            We couldn't load your dashboard data. Please try refreshing the page.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const { progressTopics, analytics, assessmentScores, recentActivity, industryInsights, userData } = dashboardData;

  return (
    <div className="relative min-h-screen mt-6 w-full overflow-hidden flex flex-col items-center justify-start bg-black/80">
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12 relative z-10">
        {urlError === 'admin-access-denied' && (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Access Denied</AlertTitle>
            <AlertDescription>
              You do not have permission to access admin pages. Admin access is restricted to authorized personnel only.
            </AlertDescription>
          </Alert>
        )}

        {/* Welcome & Quick Actions */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between bg-black/80 gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-white text-transparent bg-clip-text mb-2 drop-shadow-lg">Welcome to Your Dashboard</h1>
            <p className="text-lg text-gray-300 max-w-4xl">
              Accelerate your career with Zentor. Access all your tools, progress, and insights in one place.
            </p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 gap-8 mb-12">
          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="progress">📈</span> Learning Progress
              </CardTitle>
              <CardDescription>Track your journey and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-blue-400">Completion</span>
                  <span className="text-sm font-medium text-blue-400">{analytics.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-300 h-2.5 rounded-full transition-all duration-500" style={{ width: `${analytics.completionRate}%` }}></div>
                </div>
              </div>
              {/* Progress List */}
              <ul className="space-y-2">
                {progressTopics.map((topic, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className={`inline-block w-3 h-3 rounded-full ${topic.completed ? 'bg-green-400' : 'bg-gray-500'}`}></span>
                    <span className={topic.completed ? 'text-white' : 'text-gray-400'}>{topic.label}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Analytics & Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="insight">💡</span> Analytics & Recommendations
              </CardTitle>
              <CardDescription>Personalized insights for your growth</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span>Active Days:</span>
                  <span className="font-bold text-blue-400">{analytics.activeDays}</span>
                  <span className="ml-4">Streak:</span>
                  <span className="font-bold text-green-400">{analytics.streak} days</span>
                </div>
              </div>
              <div className="mb-3">
                <span className="block text-sm text-gray-400 mb-1">Feedback:</span>
                <span className="text-white text-sm">{analytics.feedback}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-400 mb-1">Recommended for you:</span>
                <ul className="list-disc list-inside text-blue-300 text-sm">
                  {analytics.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Assessment Scores (spans 2 columns on large screens) */}
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="assessment">📝</span> Assessment Scores
              </CardTitle>
              <CardDescription>Your recent performance & progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Best Score:</span>
                    <span className="font-bold text-green-400">{assessmentScores.bestScore}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Average:</span>
                    <span className="font-bold text-blue-400">{assessmentScores.average}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Attempts:</span>
                    <span className="font-bold text-yellow-400">{assessmentScores.attempts}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Goal:</span>
                    <span className="font-bold text-purple-400">{assessmentScores.goal}</span>
                  </div>
                  {/* Progress toward goal */}
                  <div className="mb-2">
                    <span className="block text-xs text-gray-400 mb-1">Progress to Goal:</span>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                      <div className="bg-gradient-to-r from-green-400 to-purple-400 h-2.5 rounded-full transition-all duration-500" style={{ width: `${Math.min((assessmentScores.bestScore / assessmentScores.goal) * 100, 100)}%` }}></div>
                    </div>
                  </div>
                  <button className="mt-2 px-3 py-1 bg-blue-700 text-white rounded hover:bg-blue-800 text-xs">View Details</button>
                </div>
                {/* Simple Assessment History Chart (placeholder) */}
                <div className="flex-1 flex flex-col items-center justify-center">
                  <span className="block text-xs text-gray-400 mb-1">Assessment History</span>
                  <div className="w-full h-24 flex items-end gap-1">
                    {assessmentScores.recentScores.map((item, idx) => (
                      <div key={idx} className="flex flex-col items-center justify-end h-full">
                        <div
                          className="w-4 rounded-t bg-blue-500"
                          style={{ height: `${item.score}px`, minHeight: '10px', maxHeight: '90px' }}
                          title={`Score: ${item.score}`}
                        ></div>
                        <span className="text-[10px] text-gray-400 mt-1">{item.date.slice(5)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="activity">🕒</span> Recent Activity
              </CardTitle>
              <CardDescription>Your latest actions</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-gray-700">
                {recentActivity.map((item, idx) => (
                  <li key={idx} className="py-2 flex flex-col">
                    <span className="text-white text-sm">{item.action}</span>
                    <span className="text-xs text-gray-400">{item.date}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Industry Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span role="img" aria-label="industry">🌐</span> Industry Insights
              </CardTitle>
              <CardDescription>Stay updated with the latest trends</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Summary Preview */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-4 mb-2">
                  <div>
                    <span className="block text-xs text-gray-400">Market Outlook</span>
                    <span className="font-bold text-blue-300">{industryInsights.marketOutlook}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400">Demand Level</span>
                    <span className="font-bold text-green-300">{industryInsights.demandLevel}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400">Growth Rate</span>
                    <span className="font-bold text-yellow-300">{industryInsights.growthRate}%</span>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="block text-xs text-gray-400">Top Skills</span>
                  <span className="text-sm text-white">{industryInsights.topSkills.slice(0, 4).join(', ')}</span>
                </div>
                <div className="mb-2">
                  <span className="block text-xs text-gray-400">Key Trends</span>
                  <span className="text-sm text-white">{industryInsights.keyTrends.slice(0, 3).join(', ')}</span>
                </div>
              </div>
              
            </CardContent>
          </Card>
        </div>

        {/* Support/Contact */}
        <div className="flex flex-col items-center mt-10">
          <p className="text-gray-400 mb-2">Need help or have questions?</p>
          <Link href="/contact">
            <Button variant="outline">Contact Support</Button>
          </Link>
        </div>
        
        {/* Debug Panel - Remove this in production */}
        {process.env.NODE_ENV !== 'production' && (
          <DataDebugPanel />
        )}

        {/* Debug Panel (visible only to admins) */}
        <div className="mt-12">
          <DataDebugPanel />
        </div>
      </div>
    </div>
  );
};

// Loading component
const DashboardLoader = () => {
  return (
    <LoadingScreen message="Loading dashboard..." />
  )
}

const Dashboard = () => {
  return (
    <Suspense fallback={<DashboardLoader />}>
      <DashboardContent />
    </Suspense>
  )
}

const ProtectedDashboard = () => {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  )
};

export default ProtectedDashboard