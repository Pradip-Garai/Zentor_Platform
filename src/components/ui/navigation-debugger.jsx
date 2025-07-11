"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// This component helps debug navigation and path issues
export function NavigationDebugger() {
  const pathname = usePathname();
  
  useEffect(() => {
    console.log('Current path:', pathname);
  }, [pathname]);
  
  return null; // This component doesn't render anything visible
}
