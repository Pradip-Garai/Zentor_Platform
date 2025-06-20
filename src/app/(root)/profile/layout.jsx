'use client';

import { Suspense } from 'react';
import ProfilePage from './page';
import { LoadingScreen } from '@/components/ui/loading-screen';

export default function ProfileLayout({ children }) {  return (
    <Suspense fallback={<LoadingScreen message="Loading profile..." />}>
      <ProfilePage />
    </Suspense>
  );
}
