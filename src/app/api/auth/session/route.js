import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// POST /api/auth/session - Create a new session after successful login
export async function POST(request) {
  try {
    const { token } = await request.json();
    
    if (!token) {
      console.error('Session creation failed: No token provided');
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }    console.log('Creating session with token length:', token.length);

    // Set the auth token as an HTTP-only cookie
    const cookieStore = await cookies();
    cookieStore.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      // 7 days
      maxAge: 60 * 60 * 24 * 7,
    });

    console.log('Session created successfully');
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
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      console.log('No auth token found in cookies');
      return NextResponse.json({ authenticated: false });
    }
    
    console.log('Auth token found, length:', token.length);
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json({ authenticated: false });
  }
}
