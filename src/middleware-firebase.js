import { NextResponse } from 'next/server';

const protectedRoutes = [
  '/dashboard',
  '/resource-arena',
  '/profile',
  '/admin-dashboard',

];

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

export async function middleware(request) {
  const path = request.nextUrl.pathname;
  
  const isProtectedRoute = protectedRoutes.some(route => 
    path.startsWith(route) || path === route
  );

  const authCookie = request.cookies.get('auth_token')?.value;

  console.log(`Middleware: ${path}, Protected: ${isProtectedRoute}, Has Token: ${!!authCookie}`);

  if (isProtectedRoute) {
    if (!authCookie || !(await verifyToken(authCookie))) {
      console.log(`Redirecting to signin: No valid token for protected route ${path}`);
      const redirectUrl = new URL('/auth/signin', request.url);
      redirectUrl.searchParams.set('callbackUrl', path);
      return NextResponse.redirect(redirectUrl);
    }
  }

  const isAuthPage = path.startsWith('/auth/signin') || path.startsWith('/auth/signup') || path.startsWith('/auth/reset-password');
  if (isAuthPage && authCookie && (await verifyToken(authCookie))) {
    console.log(`Redirecting authenticated user from auth page ${path} to resource-arena`);
    return NextResponse.redirect(new URL('/resource-arena', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
    '/(api|trpc)(.*)',
  ],
};
