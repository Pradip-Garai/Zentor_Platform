import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// POST /api/auth/logout - Clear the user session
export async function POST() {
  try {
    // Delete the auth cookie with proper options
    const cookieStore = cookies();
    
    // Try both ways to delete the cookie for maximum reliability
    cookieStore.delete('auth_token');
    
    // Also set an expired cookie to force browsers to remove it
    const response = NextResponse.json({ success: true });
    response.cookies.set({
      name: 'auth_token',
      value: '', 
      expires: new Date(0),
      path: '/',
    });
    
    console.log('Auth token cookie successfully deleted');
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
