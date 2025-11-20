import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { user } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Extract Authorization header
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          error: 'Authorization header required',
          code: 'NO_AUTH_HEADER'
        },
        { status: 401 }
      );
    }

    // Extract token from "Bearer {token}" format
    const token = authHeader.substring(7);

    if (!token) {
      return NextResponse.json(
        { 
          error: 'Authorization header required',
          code: 'NO_AUTH_HEADER'
        },
        { status: 401 }
      );
    }

    // Create headers object with authorization token for better-auth
    const headers = new Headers();
    headers.set('Authorization', authHeader);

    // Validate session using better-auth
    const session = await auth.api.getSession({
      headers: headers
    });

    if (!session || !session.user) {
      return NextResponse.json(
        { 
          error: 'Unauthorized - No valid session',
          code: 'UNAUTHORIZED'
        },
        { status: 401 }
      );
    }

    // Fetch fresh user data from database to get current role
    const userData = await db
      .select()
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (userData.length === 0) {
      return NextResponse.json(
        { 
          error: 'User not found',
          code: 'USER_NOT_FOUND'
        },
        { status: 404 }
      );
    }

    const currentUser = userData[0];

    // Check if user has admin role
    const isAdmin = currentUser.role === 'admin';

    // Return success response with isAdmin flag and user data
    return NextResponse.json(
      {
        isAdmin,
        user: {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          emailVerified: currentUser.emailVerified || false,
          image: currentUser.image || null
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('GET /api/verify-role error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}