"use client";

import { useRouter } from 'next/navigation';
import { Button } from './button';
import { ChevronLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Hide on homepage and main dashboard/hub
    const hideOn = ['/', '', '/resource-arena', '/auth/signup', '/auth/signin', '/auth/reset-password'];
    setShouldShow(!hideOn.includes(pathname));
  }, [pathname]);

  if (!shouldShow) return null;

  return (
    <div className="fixed hover:scale-110 transition-all top-[80px] left-5 z-[100] hidden md:block">
      <Button
        onClick={() => router.back()}
        variant="default"
        size="default"
        className="bg-transparent hover:bg-transparent text-white shadow-md"
        aria-label="Go back"
      >
        <ChevronLeft className="h-5 underline w-5 mr-1" />
        Back
      </Button>
    </div>
  );
}
