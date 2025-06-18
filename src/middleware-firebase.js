import { NextResponse } from 'next/server';

const protectedRoutes = [
  '/dashboard',
  '/resource-arena',
  '/profile',
];

// Admin routes that require authentication (but NOT admin-login)
const adminProtectedRoutes = [
  '/admin-dashboard',
  '/admin-test',
];

// Routes that should be excluded from protection
const publicRoutes = [
  '/admin-login',
  '/auth/signin',
  '/auth/signup',
  '/auth/reset-password',
];

const ADMIN_EMAIL = "zentor2026@gmail.com";

async function verifyToken(token) {
  try {
    if (!token || typeof token !== 'string') {
      return false;
    }
    
    const parts = token.split('.');
    if (parts.length !== 3) {
      return false;
    }
    
    try {
      const payload = JSON.parse(atob(parts[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      if (payload.exp && payload.exp < currentTime) {
        return false;
      }
      
      return true;
    } catch (decodeError) {
      return false;
    }
  } catch (error) {
    console.error('Token verification error:', error);
    return false;
  }
}

async function verifyAdminAccess(token) {
  try {
    if (!token || typeof token !== 'string') {
      return false;
    }
    
    const parts = token.split('.');
    if (parts.length !== 3) {
      return false;
    }
    
    try {
      const payload = JSON.parse(atob(parts[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Check if token is expired
      if (payload.exp && payload.exp < currentTime) {
        return false;
      }
      
      // Check if the email in the token matches the admin email
      if (payload.email && payload.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        return true;
      }
      
      return false;
    } catch (decodeError) {
      return false;
    }
  } catch (error) {
    console.error('Admin verification error:', error);
    return false;
  }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  
  // Check if the route is a regular protected route
  const isProtectedRoute = protectedRoutes.some(route => 
    path.startsWith(route) || path === route
  );

  // Check if the route is an admin protected route
  const isAdminProtectedRoute = adminProtectedRoutes.some(route => 
    path.startsWith(route) || path === route
  );

  // Check if the route is explicitly public
  const isPublicRoute = publicRoutes.some(route => 
    path.startsWith(route) || path === route
  );

  const authCookie = request.cookies.get('auth_token')?.value;

  console.log(`Middleware: ${path}, Protected: ${isProtectedRoute}, Admin Protected: ${isAdminProtectedRoute}, Public: ${isPublicRoute}, Has Token: ${!!authCookie}`);
  // Handle admin protected routes
  if (isAdminProtectedRoute && !isPublicRoute) {
    if (!authCookie || !(await verifyToken(authCookie))) {
      console.log(`Redirecting to admin-login: No valid token for admin route ${path}`);
      const redirectUrl = new URL('/admin-login', request.url);
      redirectUrl.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(redirectUrl);
    }
    
    // Additional check: verify admin access
    if (!(await verifyAdminAccess(authCookie))) {
      console.log(`Redirecting non-admin user from admin route ${path} to dashboard`);
      const redirectUrl = new URL('/dashboard', request.url);
      redirectUrl.searchParams.set('error', 'admin-access-denied');
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Handle regular protected routes
  if (isProtectedRoute && !isPublicRoute) {
    if (!authCookie || !(await verifyToken(authCookie))) {
      console.log(`Redirecting to signin: No valid token for protected route ${path}`);
      const redirectUrl = new URL('/auth/signin', request.url);
      redirectUrl.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Handle authenticated users trying to access auth pages
  const isAuthPage = path.startsWith('/auth/signin') || path.startsWith('/auth/signup') || path.startsWith('/auth/reset-password');
  if (isAuthPage && authCookie && (await verifyToken(authCookie))) {
    console.log(`Redirecting authenticated user from auth page ${path} to resource-arena`);
    return NextResponse.redirect(new URL('/resource-arena', request.url));
  }
  // Handle authenticated users trying to access admin-login
  if (path.startsWith('/admin-login') && authCookie && (await verifyToken(authCookie))) {
    // Only redirect if the user is actually an admin
    if (await verifyAdminAccess(authCookie)) {
      console.log(`Redirecting authenticated admin from admin-login to admin-dashboard`);
      return NextResponse.redirect(new URL('/admin-dashboard', request.url));
    } else {
      // Non-admin users should be redirected away from admin-login
      console.log(`Redirecting non-admin user from admin-login to dashboard`);
      const redirectUrl = new URL('/dashboard', request.url);
      redirectUrl.searchParams.set('error', 'admin-access-denied');
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
    '/(api|trpc)(.*)',
  ],
};
