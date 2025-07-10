import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { sendWelcomeEmail } from '@/lib/sendWelcomeEmail';

// Validate the token structure
function isValidToken(token) {
  if (!token || typeof token !== 'string') return false;
  
  // Simple validation - check if it's a JWT format
  const parts = token.split('.');
  return parts.length === 3;
}

// POST /api/auth/session - Create a new session after successful login
export async function POST(request) {
  try {
    const { token } = await request.json();
    
    if (!token || !isValidToken(token)) {
      console.error('Session creation failed: Invalid token format');
      return NextResponse.json({ error: 'Valid token is required' }, { status: 400 });
    }
      console.log('Creating session with token length:', token.length);

    // Set the auth token as an HTTP-only cookie
    // Make sure to await the cookies() call
    const cookieStore = await cookies();
    
    // Clear any existing auth_token first to avoid conflicts
    cookieStore.delete('auth_token');
    
    // Set the new auth token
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

    // Decode JWT to get user info
    let userInfo;
    try {
      userInfo = jwt.decode(token);
    } catch (e) {
      console.error('Failed to decode JWT:', e);
    }

    // Check if this is a new user session and if a "isNewUser" flag is present
    // This flag should be set during signup process only
    const isNewUser = request.headers.get('x-new-user') === 'true';
    
    // Create a unique key that combines session creation and email sending
    // This prevents race conditions where multiple concurrent requests might trigger emails
    const sessionEmailKey = `welcome_email_${userInfo?.uid || 'unknown'}`;
    const sessionStore = cookies();
    const emailAlreadySent = sessionStore.get(sessionEmailKey);
    
    if (isNewUser && userInfo && userInfo.email && userInfo.name && !emailAlreadySent) {
      try {
        // Set a cookie indicating we're sending the welcome email
        // This prevents duplicate emails if multiple session requests come in quickly
        sessionStore.set({
          name: sessionEmailKey,
          value: 'sent',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          // 1 hour validity should be enough to prevent duplicates
          maxAge: 60 * 60,
        });
        
        // Actually send the email
        await sendWelcomeEmail({ to: userInfo.email, name: userInfo.name });
        console.log('Welcome email sent to new user:', userInfo.email);
      } catch (e) {
        console.error('Failed to send welcome email:', e);
      }
    }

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
    // Make sure to await the cookies() call
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token || !isValidToken(token)) {
      console.log('No valid auth token found in cookies');
      return NextResponse.json({ authenticated: false });
    }
    
    // Here you could add more validation of the token if needed
    
    console.log('Auth token found and validated, length:', token.length);
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json({ authenticated: false });
  }
}
