'use client';

import { usePathname } from 'next/navigation';
import { Footer } from './footer';

export function FooterWrapper() {
  const pathname = usePathname();
  
  // Check if the current path is a public route
  const isPublicRoute = (path) => {
    const publicPaths = ['/', '/auth/signin', '/auth/signup', '/auth/reset-password', '/contact'];
    return publicPaths.some(route => path === route);
  };

  if (!isPublicRoute(pathname)) {
    return null;
  }

  return <Footer />;
}
