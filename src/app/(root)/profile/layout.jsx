'use client';

import { Suspense } from 'react';
import ProfilePage from './page';

export default function ProfileLayout({ children }) {
  return (
    <Suspense fallback={
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-lg font-medium">Loading profile...</p>
        </div>
      </div>
    }>
      <ProfilePage />
    </Suspense>
  );
}
