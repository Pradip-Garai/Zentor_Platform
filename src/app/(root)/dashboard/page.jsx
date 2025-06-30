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
          <div className='bg-black/80'>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text mb-2">Welcome to Your Dashboard</h1>
            <p className="text-lg text-gray-300 max-w-2xl">
              Accelerate your career with Zentor. Access all your tools, progress, and insights in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/resource-arena/resume-cover-tools">
              <Button variant="secondary">Build Resume</Button>
            </Link>
            <Link href="/resource-arena/resume-cover-tools/cover-letter-generator">
              <Button variant="secondary">Generate Cover Letter</Button>
            </Link>
            <Link href="/resource-arena/assessment-center">
              <Button variant="secondary">Start Assessment</Button>
            </Link>
            <Link href="/resource-arena">
              <Button variant="secondary">Explore Resources</Button>
            </Link>
          </div>
        </div>


        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Progress Overview */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
              <CardDescription>Track your journey and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-blue-500">Completion</span>
                  <span className="text-sm font-medium text-blue-500">{mockAnalytics.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                  <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${mockAnalytics.completionRate}%` }}></div>
                </div>
              </div>
              {/* Progress List */}
              <ul className="space-y-2">
                {mockProgressTopics.map((topic, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className={`inline-block w-3 h-3 rounded-full ${topic.completed ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                    <span className={topic.completed ? 'text-white' : 'text-gray-400'}>{topic.label}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Analytics & Recommendations */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Analytics & Recommendations</CardTitle>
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

          {/* Recent Activity */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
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
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Industry Insights</CardTitle>
              <CardDescription>Stay updated with the latest trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto">
                <IndustryInsightView insights={mockIndustryInsights} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features & Shortcuts */}
        <div className="mb-12 items-center justify-center">
          <h2 className="text-2xl text-center items-center font-bold mb-7 text-white">Your Tools & Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">{features.map((feature, index) => {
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
          })}</div>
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