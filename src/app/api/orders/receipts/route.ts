import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orderReceipts, orders } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, receiptUrl } = body;

    // Validate required fields
    if (!orderId) {
      return NextResponse.json({ 
        error: "Order ID is required",
        code: "MISSING_ORDER_ID" 
      }, { status: 400 });
    }

    if (!receiptUrl) {
      return NextResponse.json({ 
        error: "Receipt URL is required",
        code: "MISSING_RECEIPT_URL" 
      }, { status: 400 });
    }

    // Validate orderId is a valid integer
    const orderIdInt = parseInt(orderId);
    if (isNaN(orderIdInt)) {
      return NextResponse.json({ 
        error: "Order ID must be a valid integer",
        code: "INVALID_ORDER_ID" 
      }, { status: 400 });
    }

    // Validate receiptUrl is a string
    if (typeof receiptUrl !== 'string' || receiptUrl.trim() === '') {
      return NextResponse.json({ 
        error: "Receipt URL must be a valid string",
        code: "INVALID_RECEIPT_URL" 
      }, { status: 400 });
    }

    // Check if order exists
    const existingOrder = await db.select()
      .from(orders)
      .where(eq(orders.id, orderIdInt))
      .limit(1);

    if (existingOrder.length === 0) {
      return NextResponse.json({ 
        error: "Order not found",
        code: "ORDER_NOT_FOUND" 
      }, { status: 404 });
    }

    const order = existingOrder[0];
    const currentTimestamp = new Date().toISOString();

    // Insert receipt
    const newReceipt = await db.insert(orderReceipts)
      .values({
        orderId: orderIdInt,
        receiptUrl: receiptUrl.trim(),
        uploadedAt: currentTimestamp,
      })
      .returning();

    // Update order status to PAYMENT_SUBMITTED if currently PENDING
    if (order.status === 'PENDING') {
      await db.update(orders)
        .set({
          status: 'PAYMENT_SUBMITTED',
          updatedAt: currentTimestamp
        })
        .where(eq(orders.id, orderIdInt));
    } else {
      // Just update the timestamp
      await db.update(orders)
        .set({
          updatedAt: currentTimestamp
        })
        .where(eq(orders.id, orderIdInt));
    }

    return NextResponse.json({
      id: newReceipt[0].id,
      orderId: newReceipt[0].orderId,
      receiptUrl: newReceipt[0].receiptUrl,
      uploadedAt: newReceipt[0].uploadedAt,
      message: 'Receipt uploaded successfully'
    }, { status: 201 });

  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    // Validate orderId is provided
    if (!orderId) {
      return NextResponse.json({ 
        error: "Order ID is required",
        code: "MISSING_ORDER_ID" 
      }, { status: 400 });
    }

    // Validate orderId is a valid integer
    const orderIdInt = parseInt(orderId);
    if (isNaN(orderIdInt)) {
      return NextResponse.json({ 
        error: "Order ID must be a valid integer",
        code: "INVALID_ORDER_ID" 
      }, { status: 400 });
    }

    // Get all receipts for the order
    const receipts = await db.select()
      .from(orderReceipts)
      .where(eq(orderReceipts.orderId, orderIdInt))
      .orderBy(desc(orderReceipts.uploadedAt));

    return NextResponse.json(receipts, { status: 200 });

  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Validate id is provided
    if (!id) {
      return NextResponse.json({ 
        error: "Receipt ID is required",
        code: "MISSING_RECEIPT_ID" 
      }, { status: 400 });
    }

    // Validate id is a valid integer
    const receiptIdInt = parseInt(id);
    if (isNaN(receiptIdInt)) {
      return NextResponse.json({ 
        error: "Receipt ID must be a valid integer",
        code: "INVALID_RECEIPT_ID" 
      }, { status: 400 });
    }

    const body = await request.json();
    const { verifiedBy } = body;

    // Validate verifiedBy is provided
    if (!verifiedBy) {
      return NextResponse.json({ 
        error: "Verified by user ID is required",
        code: "MISSING_VERIFIED_BY" 
      }, { status: 400 });
    }

    // Check if receipt exists
    const existingReceipt = await db.select()
      .from(orderReceipts)
      .where(eq(orderReceipts.id, receiptIdInt))
      .limit(1);

    if (existingReceipt.length === 0) {
      return NextResponse.json({ 
        error: "Receipt not found",
        code: "RECEIPT_NOT_FOUND" 
      }, { status: 404 });
    }

    const receipt = existingReceipt[0];
    const currentTimestamp = new Date().toISOString();

    // Update receipt with verification details
    const updatedReceipt = await db.update(orderReceipts)
      .set({
        verifiedAt: currentTimestamp,
        verifiedBy: parseInt(verifiedBy)
      })
      .where(eq(orderReceipts.id, receiptIdInt))
      .returning();

    // Get the related order
    const relatedOrder = await db.select()
      .from(orders)
      .where(eq(orders.id, receipt.orderId!))
      .limit(1);

    // Update order status to PAYMENT_VERIFIED if currently PAYMENT_SUBMITTED
    if (relatedOrder.length > 0 && relatedOrder[0].status === 'PAYMENT_SUBMITTED') {
      await db.update(orders)
        .set({
          status: 'PAYMENT_VERIFIED',
          updatedAt: currentTimestamp
        })
        .where(eq(orders.id, receipt.orderId!));
    }

    return NextResponse.json({
      id: updatedReceipt[0].id,
      orderId: updatedReceipt[0].orderId,
      receiptUrl: updatedReceipt[0].receiptUrl,
      uploadedAt: updatedReceipt[0].uploadedAt,
      verifiedAt: updatedReceipt[0].verifiedAt,
      verifiedBy: updatedReceipt[0].verifiedBy,
      message: 'Receipt verified successfully'
    }, { status: 200 });

  } catch (error: any) {
    console.error('PATCH error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}