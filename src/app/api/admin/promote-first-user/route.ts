import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { user } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Extract Authorization header
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader) {
      return NextResponse.json(
        { 
          error: 'Authorization header required',
          code: 'NO_AUTH_HEADER'
        },
        { status: 401 }
      );
    }

    // Validate Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { 
          error: 'Authorization header required',
          code: 'NO_AUTH_HEADER'
        },
        { status: 401 }
      );
    }

    // Extract token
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

    // Validate session using better-auth
    const session = await auth.api.getSession({
      headers: request.headers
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

    // Check if any admin exists in the system
    const adminCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(user)
      .where(eq(user.role, 'admin'));

    const count = adminCount[0]?.count || 0;

    if (count > 0) {
      return NextResponse.json(
        { 
          error: 'Admin already exists in the system',
          code: 'ADMIN_EXISTS'
        },
        { status: 403 }
      );
    }

    // Promote current user to admin
    const updatedUser = await db
      .update(user)
      .set({ role: 'admin' })
      .where(eq(user.id, session.user.id))
      .returning();

    if (updatedUser.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to update user role',
          code: 'UPDATE_FAILED'
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Successfully promoted to admin',
        user: {
          id: updatedUser[0].id,
          email: updatedUser[0].email,
          name: updatedUser[0].name,
          role: updatedUser[0].role
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}