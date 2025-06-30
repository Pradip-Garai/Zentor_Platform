'use client';

import React, { Suspense } from 'react';
import ProtectedRoute from '@/components/protected-route';
import { useSearchParams } from 'next/navigation';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { DotBackground } from '@/components/ui/DotBackground';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LearningProgress } from '@/components/learning-progress';
import IndustryInsightView from '@/components/IndustryInsight-view';
import Link from 'next/link';
import { features } from '@/data/features';

// Component that uses searchParams
const mockProgressTopics = [
  { label: 'Resume Created', completed: true },
  { label: 'Cover Letter Generated', completed: true },
  { label: 'First Assessment Completed', completed: false },
  { label: 'Profile Completed', completed: false },
  { label: 'Joined Community', completed: false },
];

const mockAnalytics = {
  completionRate: 40,
  activeDays: 12,
  streak: 3,
  feedback: 'Great start! Complete your profile and first assessment to unlock more features.',
  recommendations: [
    'Complete your profile for personalized job matches.',
    'Take your first assessment to benchmark your skills.',
    'Explore trending industry resources.',
  ],
  recentActivity: [
    { action: 'Generated a Cover Letter', date: '2025-06-28' },
    { action: 'Created Resume', date: '2025-06-27' },
    { action: 'Joined Zentor Community', date: '2025-06-25' },
  ],
};

const mockIndustryInsights = {
  salaryRanges: [
    { role: 'Software Engineer', min: 600, median: 1200, max: 2000 },
    { role: 'Data Analyst', min: 500, median: 1000, max: 1800 },
  ],
  marketOutlook: 'Positive',
  growthRate: 8.2,
  demandLevel: 'High',
  topSkills: ['React', 'Node.js', 'SQL', 'Communication'],
  keyTrends: ['Remote Work', 'AI Integration', 'Upskilling'],
  recommendedSkills: ['TypeScript', 'Cloud', 'Leadership'],
  lastUpdated: new Date().toISOString(),
  nextUpdate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
};


// Mock assessment scores data
const mockAssessmentScores = {
  bestScore: 92,
  recentScores: [
    { date: '2025-06-28', score: 88 },
    { date: '2025-06-20', score: 92 },
    { date: '2025-06-10', score: 75 },
    { date: '2025-06-01', score: 60 },
    { date: '2025-05-20', score: 70 },
  ],
  average: 81,
  attempts: 5,
  goal: 95,
};

const DashboardContent = () => {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  return (
    <div className="relative min-h-screen mt-6 w-full overflow-hidden flex flex-col items-center justify-start bg-black/80">
      {/* <DotBackground className="absolute inset-0" /> */}
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-12 relative z-10">
        {error === 'admin-access-denied' && (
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
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-white to-blue-300 text-transparent bg-clip-text mb-2 drop-shadow-lg">Welcome to Your Dashboard</h1>
            <p className="text-lg text-gray-300 max-w-2xl">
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
                  <span className="text-sm font-medium text-blue-400">{mockAnalytics.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-300 h-2.5 rounded-full transition-all duration-500" style={{ width: `${mockAnalytics.completionRate}%` }}></div>
                </div>
              </div>
              {/* Progress List */}
              <ul className="space-y-2">
                {mockProgressTopics.map((topic, idx) => (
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
                  <span className="font-bold text-blue-400">{mockAnalytics.activeDays}</span>
                  <span className="ml-4">Streak:</span>
                  <span className="font-bold text-green-400">{mockAnalytics.streak} days</span>
                </div>
              </div>
              <div className="mb-3">
                <span className="block text-sm text-gray-400 mb-1">Feedback:</span>
                <span className="text-white text-sm">{mockAnalytics.feedback}</span>
              </div>
              <div>
                <span className="block text-sm text-gray-400 mb-1">Recommended for you:</span>
                <ul className="list-disc list-inside text-blue-300 text-sm">
                  {mockAnalytics.recommendations.map((rec, idx) => (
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
                    <span className="font-bold text-green-400">{mockAssessmentScores.bestScore}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Average:</span>
                    <span className="font-bold text-blue-400">{mockAssessmentScores.average}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Attempts:</span>
                    <span className="font-bold text-yellow-400">{mockAssessmentScores.attempts}</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between text-sm text-gray-300">
                    <span>Goal:</span>
                    <span className="font-bold text-purple-400">{mockAssessmentScores.goal}</span>
                  </div>
                  {/* Progress toward goal */}
                  <div className="mb-2">
                    <span className="block text-xs text-gray-400 mb-1">Progress to Goal:</span>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                      <div className="bg-gradient-to-r from-green-400 to-purple-400 h-2.5 rounded-full transition-all duration-500" style={{ width: `${Math.min((mockAssessmentScores.bestScore / mockAssessmentScores.goal) * 100, 100)}%` }}></div>
                    </div>
                  </div>
                  <button className="mt-2 px-3 py-1 bg-blue-700 text-white rounded hover:bg-blue-800 text-xs">View Details</button>
                </div>
                {/* Simple Assessment History Chart (placeholder) */}
                <div className="flex-1 flex flex-col items-center justify-center">
                  <span className="block text-xs text-gray-400 mb-1">Assessment History</span>
                  <div className="w-full h-24 flex items-end gap-1">
                    {mockAssessmentScores.recentScores.map((item, idx) => (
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
                {mockAnalytics.recentActivity.map((item, idx) => (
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
                    <span className="font-bold text-blue-300">{mockIndustryInsights.marketOutlook}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400">Demand Level</span>
                    <span className="font-bold text-green-300">{mockIndustryInsights.demandLevel}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-gray-400">Growth Rate</span>
                    <span className="font-bold text-yellow-300">{mockIndustryInsights.growthRate}%</span>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="block text-xs text-gray-400">Top Skills</span>
                  <span className="text-sm text-white">{mockIndustryInsights.topSkills.slice(0, 4).join(', ')}</span>
                </div>
                <div className="mb-2">
                  <span className="block text-xs text-gray-400">Key Trends</span>
                  <span className="text-sm text-white">{mockIndustryInsights.keyTrends.slice(0, 3).join(', ')}</span>
                </div>
              </div>
              
            </CardContent>
          </Card>
        </div>

        {/* Features & Shortcuts */}
        <div className="mb-12 items-center justify-center">
          <h2 className="text-2xl text-center items-center font-bold mb-7 text-white">Your Tools & Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => {
              return (
                <Card
                  key={index}
                  className="border-2 hover:border-primary transition-colors duration-300">
                  <CardContent className="pt-2 text-center flex flex-col items-center">
                    <div className="flex flex-col items-center justify-center">
                      {feature.icon}
                      <h3 className="text-md font-bold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Support/Contact */}
        <div className="flex flex-col items-center mt-10">
          <p className="text-gray-400 mb-2">Need help or have questions?</p>
          <Link href="/contact">
            <Button variant="outline">Contact Support</Button>
          </Link>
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