import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq } from 'drizzle-orm';

const VALID_STATUSES = ['PENDING', 'PAYMENT_SUBMITTED', 'PAYMENT_VERIFIED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Validate ID
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { 
          error: 'Valid ID is required',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { status } = body;

    // Validate status field presence
    if (!status) {
      return NextResponse.json(
        { 
          error: 'Status is required',
          code: 'MISSING_STATUS'
        },
        { status: 400 }
      );
    }

    // Validate status value
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { 
          error: 'Invalid status. Must be one of: PENDING, PAYMENT_SUBMITTED, PAYMENT_VERIFIED, PROCESSING, SHIPPED, DELIVERED, CANCELLED',
          code: 'INVALID_STATUS'
        },
        { status: 400 }
      );
    }

    // Check if order exists
    const existingOrder = await db.select()
      .from(orders)
      .where(eq(orders.id, parseInt(id)))
      .limit(1);

    if (existingOrder.length === 0) {
      return NextResponse.json(
        { 
          error: 'Order not found',
          code: 'ORDER_NOT_FOUND'
        },
        { status: 404 }
      );
    }

    // Update order status
    const updatedOrder = await db.update(orders)
      .set({
        status,
        updatedAt: new Date().toISOString()
      })
      .where(eq(orders.id, parseInt(id)))
      .returning();

    return NextResponse.json(
      {
        id: updatedOrder[0].id,
        orderNumber: updatedOrder[0].orderNumber,
        status: updatedOrder[0].status,
        updatedAt: updatedOrder[0].updatedAt,
        message: 'Order status updated successfully'
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error as Error).message
      },
      { status: 500 }
    );
  }
}