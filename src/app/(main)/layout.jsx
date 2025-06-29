import { ResumeInfoProvider } from '@/context/ResumeInfoContext';
import React from 'react';

export default function MainLayout({ children }) {
  return (
    <ResumeInfoProvider>
      {children}
    </ResumeInfoProvider>
  );
}
