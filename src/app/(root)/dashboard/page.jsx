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
  'Resume Created',
  'Cover Letter Generated',
  'First Assessment Completed',
  'Profile Completed',
  'Joined Community',
];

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {/* Progress Overview */}
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
              <CardDescription>Track your journey and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <LearningProgress topics={mockProgressTopics} />
            </CardContent>
          </Card>

          {/* Industry Insights */}
          <Card className="col-span-1 lg:col-span-2">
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
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-white">Your Tools & Features</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <Card key={feature.title} className="h-full bg-gradient-to-br from-gray-900/80 to-black/90 border-1 border-primary/20">
                <CardHeader className="flex flex-col items-center">
                  {feature.icon}
                  <CardTitle className="text-center text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-400 text-center text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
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