import { NextResponse } from 'next/server';

// Define protected routes that require authentication
const protectedRoutes = [
  '/preparation-dashboard',
  '/dashboard',
  '/resource-arena',
  // Add other protected routes here
];

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  
  // Check if the requested path is a protected route
  const isProtectedRoute = protectedRoutes.some(route => 
    path.startsWith(route) || path === route
  );

  // Get the auth cookie
  const authCookie = request.cookies.get('auth_token')?.value;

  // If the route is protected and there's no auth cookie
  if (isProtectedRoute && !authCookie) {
    // Redirect to sign in page, preserving the original URL to redirect back after sign in
    const redirectUrl = new URL('/auth/signin', request.url);
    redirectUrl.searchParams.set('callbackUrl', path);
    return NextResponse.redirect(redirectUrl);
  }

  // If trying to access auth pages while already logged in
  const isAuthPage = path.startsWith('/auth/signin') || path.startsWith('/auth/signup');
  if (isAuthPage && authCookie) {
    // Redirect to dashboard if already logged in
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next/static|_next/image|favicon.ico).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
