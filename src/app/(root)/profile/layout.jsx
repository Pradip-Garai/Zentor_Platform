'use client';

import { Suspense } from 'react';
import { LoadingScreen } from '@/components/ui/loading-screen';

export default function ProfileLayout({ children }) {
  return (
    <Suspense fallback={<LoadingScreen message="Loading profile details..." />}>
      <div className="flex bg-black/80 flex-col items-center justify-center min-h-screen p-1">
      {children}
      </div>
    </Suspense>
  );
}
