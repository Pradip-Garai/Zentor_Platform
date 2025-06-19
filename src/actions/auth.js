'use server';

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Set a cookie with the auth token
export async function setAuthCookie(token) {
  // Set secure cookie that expires in 7 days
  cookies().set({
    name: 'auth_token',
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // 7 days
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true };
}

// Clear the auth cookie when user logs out
export async function clearAuthCookie() {
  cookies().delete('auth_token');
  return { success: true };
}

// Verify a session - this would be used in middleware
export async function getSession() {
  const token = cookies().get('auth_token')?.value;
  
  if (!token) {
    return null;
  }
  
  return { token };
}

// Added auth function to support server components
export async function auth() {
  const session = await getSession();
  
  if (!session) {
    return { userId: null };
  }
  
  // For now, we're using the token itself as the userId
  // In a real application, you would verify the token and extract the actual userId
  return { userId: session.token };
}
