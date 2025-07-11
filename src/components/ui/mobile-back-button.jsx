"use client";

import { useRouter } from 'next/navigation';
import { Button } from './button';
import { ChevronLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function MobileBackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const [shouldShow, setShouldShow] = useState(false);
  
  useEffect(() => {
    // Check if we're on any page other than the homepage
    const isHomepage = pathname === '/' || pathname === '';
    setShouldShow(!isHomepage);
    
    console.log('Mobile Back Button - Path:', pathname, 'Show:', !isHomepage);
  }, [pathname]);
  
  if (!shouldShow) {
    return null;
  }
  
  return (
    <Button
      onClick={() => router.back()}
      variant="ghost"
      size="sm"
      className="bg-black/80 text-white md:hidden flex items-center rounded-md shadow-sm hover:bg-black/90 transition-all duration-200"
      aria-label="Go back"
    >
      <ChevronLeft className="h-5 w-5 mr-1" />
      Back
    </Button>
  );
}
