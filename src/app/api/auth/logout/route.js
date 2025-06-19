import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// POST /api/auth/logout - Clear the user session
export async function POST() {  try {
    // Delete the auth cookie
    const cookieStore = await cookies();
    cookieStore.delete('auth_token');
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
