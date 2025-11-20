import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { storeSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const settings = await db.select()
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    if (settings.length === 0) {
      return NextResponse.json({ 
        error: 'Settings not found',
        code: 'SETTINGS_NOT_FOUND' 
      }, { status: 404 });
    }

    return NextResponse.json(settings[0], { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { bankName, accountNumber, accountName, phone, email } = body;

    // Validate email format if provided
    if (email !== undefined && email !== null && email !== '') {
      const trimmedEmail = email.trim();
      if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
        return NextResponse.json({ 
          error: 'Invalid email format',
          code: 'INVALID_EMAIL' 
        }, { status: 400 });
      }
    }

    // Prepare update data - only include provided fields
    const updateData: Record<string, string> = {
      updatedAt: new Date().toISOString()
    };

    if (bankName !== undefined) {
      updateData.bankName = typeof bankName === 'string' ? bankName.trim() : bankName;
    }
    if (accountNumber !== undefined) {
      updateData.accountNumber = typeof accountNumber === 'string' ? accountNumber.trim() : accountNumber;
    }
    if (accountName !== undefined) {
      updateData.accountName = typeof accountName === 'string' ? accountName.trim() : accountName;
    }
    if (phone !== undefined) {
      updateData.phone = typeof phone === 'string' ? phone.trim() : phone;
    }
    if (email !== undefined) {
      updateData.email = typeof email === 'string' ? email.trim() : email;
    }

    // Check if settings record exists
    const existingSettings = await db.select()
      .from(storeSettings)
      .where(eq(storeSettings.id, 1))
      .limit(1);

    let result;

    if (existingSettings.length === 0) {
      // Create new settings record with id=1
      result = await db.insert(storeSettings)
        .values({
          id: 1,
          bankName: updateData.bankName || null,
          accountNumber: updateData.accountNumber || null,
          accountName: updateData.accountName || null,
          phone: updateData.phone || null,
          email: updateData.email || null,
          updatedAt: updateData.updatedAt
        })
        .returning();
    } else {
      // Update existing settings record
      result = await db.update(storeSettings)
        .set(updateData)
        .where(eq(storeSettings.id, 1))
        .returning();
    }

    if (result.length === 0) {
      return NextResponse.json({ 
        error: 'Failed to update settings',
        code: 'UPDATE_FAILED' 
      }, { status: 500 });
    }

    return NextResponse.json(result[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}