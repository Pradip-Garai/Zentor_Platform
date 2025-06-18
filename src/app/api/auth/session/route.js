import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// POST /api/auth/session - Create a new session after successful login
export async function POST(request) {
  try {
    const { token } = await request.json();
    
    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // Set the auth token as an HTTP-only cookie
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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/auth/session - Check if user is authenticated
export async function GET() {
  const token = cookies().get('auth_token')?.value;
  
  if (!token) {
    return NextResponse.json({ authenticated: false });
  }
  
  return NextResponse.json({ authenticated: true });
}
