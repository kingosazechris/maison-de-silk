import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, orderItems, skus, products } from '@/db/schema';
import { eq, like, and, desc, or, sql } from 'drizzle-orm';
import resend from '@/lib/resend';
import { OrderConfirmationEmail } from '@/emails/OrderConfirmation';
import { NewOrderNotificationEmail } from '@/emails/NewOrderNotification';

const generateOrderNumber = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.getTime().toString().slice(-3);
  return `ORD-${dateStr}-${timeStr}`;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const orderNumber = searchParams.get('orderNumber');

    // Get single order by ID
    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json(
          { error: 'Valid ID is required', code: 'INVALID_ID' },
          { status: 400 }
        );
      }

      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, parseInt(id)))
        .limit(1);

      if (order.length === 0) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, parseInt(id)));

      const itemsWithSubtotal = items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.price,
      }));

      return NextResponse.json({
        order: order[0],
        items: itemsWithSubtotal,
      });
    }

    // Get order by order number (for customer tracking)
    if (orderNumber) {
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.orderNumber, orderNumber))
        .limit(1);

      if (order.length === 0) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order[0].id));

      const itemsWithSubtotal = items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.price,
      }));

      return NextResponse.json({
        order: order[0],
        items: itemsWithSubtotal,
      });
    }

    // List orders with pagination and filters
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');
    const statusFilter = searchParams.get('status');
    const userIdFilter = searchParams.get('userId');

    let query = db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerEmail: orders.customerEmail,
        status: orders.status,
        totalAmount: orders.totalAmount,
        createdAt: orders.createdAt,
        itemCount: sql<number>`(SELECT COUNT(*) FROM ${orderItems} WHERE ${orderItems.orderId} = ${orders.id})`,
      })
      .from(orders)
      .$dynamic();

    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(orders.orderNumber, `%${search}%`),
          like(orders.customerName, `%${search}%`),
          like(orders.customerEmail, `%${search}%`)
        )
      );
    }

    if (statusFilter) {
      conditions.push(eq(orders.status, statusFilter));
    }

    if (userIdFilter) {
      conditions.push(eq(orders.userId, userIdFilter));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results);
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      paymentMethod,
      bankAccountName,
      bankAccountNumber,
      notes,
      userId,
    } = body;

    // Validate required fields
    if (!customerName) {
      return NextResponse.json(
        { error: 'Customer name is required', code: 'MISSING_CUSTOMER_NAME' },
        { status: 400 }
      );
    }

    if (!customerEmail) {
      return NextResponse.json(
        { error: 'Customer email is required', code: 'MISSING_CUSTOMER_EMAIL' },
        { status: 400 }
      );
    }

    if (!customerPhone) {
      return NextResponse.json(
        { error: 'Customer phone is required', code: 'MISSING_CUSTOMER_PHONE' },
        { status: 400 }
      );
    }

    if (!shippingAddress) {
      return NextResponse.json(
        {
          error: 'Shipping address is required',
          code: 'MISSING_SHIPPING_ADDRESS',
        },
        { status: 400 }
      );
    }

    if (!paymentMethod) {
      return NextResponse.json(
        { error: 'Payment method is required', code: 'MISSING_PAYMENT_METHOD' },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Order items are required', code: 'MISSING_ORDER_ITEMS' },
        { status: 400 }
      );
    }

    // Validate each item
    for (const item of items) {
      if (!item.skuId || typeof item.skuId !== 'number') {
        return NextResponse.json(
          { error: 'Invalid SKU ID in order items', code: 'INVALID_SKU_ID' },
          { status: 400 }
        );
      }

      if (
        !item.quantity ||
        typeof item.quantity !== 'number' ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          { error: 'Invalid quantity in order items', code: 'INVALID_QUANTITY' },
          { status: 400 }
        );
      }
    }

    // Validate SKUs and check stock
    const skuIds = items.map((item) => item.skuId);
    const skuRecords = await db
      .select()
      .from(skus)
      .where(
        or(...skuIds.map((id) => eq(skus.id, id)))
      );

    if (skuRecords.length !== skuIds.length) {
      return NextResponse.json(
        { error: 'One or more SKUs not found', code: 'SKU_NOT_FOUND' },
        { status: 400 }
      );
    }

    // Check stock availability
    for (const item of items) {
      const sku = skuRecords.find((s) => s.id === item.skuId);
      if (!sku) {
        return NextResponse.json(
          { error: `SKU ${item.skuId} not found`, code: 'SKU_NOT_FOUND' },
          { status: 400 }
        );
      }

      if (sku.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for SKU ${item.skuId}. Available: ${sku.stock}, Requested: ${item.quantity}`,
            code: 'INSUFFICIENT_STOCK',
          },
          { status: 400 }
        );
      }
    }

    // Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      const sku = skuRecords.find((s) => s.id === item.skuId);
      if (sku) {
        totalAmount += sku.price * item.quantity;
      }
    }

    // Generate order number
    const orderNumber = generateOrderNumber();
    const now = new Date().toISOString();

    // Create order
    const newOrder = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: userId || null,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        totalAmount,
        status: 'PENDING',
        paymentMethod,
        bankAccountName: bankAccountName?.trim(),
        bankAccountNumber: bankAccountNumber?.trim(),
        notes: notes?.trim(),
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const orderId = newOrder[0].id;

    // Create order items and update stock
    const orderItemsData = [];
    for (const item of items) {
      const sku = skuRecords.find((s) => s.id === item.skuId);
      if (!sku) continue;

      // Get product name
      const product = await db
        .select()
        .from(products)
        .where(eq(products.id, sku.productId!))
        .limit(1);

      const productName = product.length > 0 ? product[0].name : 'Unknown Product';

      // Insert order item
      await db.insert(orderItems).values({
        orderId,
        skuId: item.skuId,
        productName,
        variantName: sku.variantName,
        quantity: item.quantity,
        price: sku.price,
        createdAt: now,
      });

      orderItemsData.push({
        productName,
        variantName: sku.variantName,
        quantity: item.quantity,
        price: sku.price,
      });

      // Update stock
      await db
        .update(skus)
        .set({
          stock: sql`${skus.stock} - ${item.quantity}`,
          updatedAt: now,
        })
        .where(eq(skus.id, item.skuId));
    }

    // Send emails (don't block the response if emails fail)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://yourdomain.com';
    const trackingUrl = `${baseUrl}/track-order?orderNumber=${orderNumber}`;
    const adminUrl = `${baseUrl}/admin/orders`;
    const orderDate = new Date(now).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    // Send customer confirmation email
    Promise.all([
      resend.emails.send({
        from: `Maison de Silk <orders@${process.env.RESEND_DOMAIN || 'yourdomain.com'}>`,
        to: customerEmail.trim().toLowerCase(),
        subject: `Order Confirmation - ${orderNumber}`,
        react: OrderConfirmationEmail({
          orderNumber,
          customerName: customerName.trim(),
          totalAmount,
          orderDate,
          trackingUrl,
          items: orderItemsData,
          shippingAddress: shippingAddress.trim(),
        }),
      }),
      // Send admin notification email
      resend.emails.send({
        from: `Maison de Silk <orders@${process.env.RESEND_DOMAIN || 'yourdomain.com'}>`,
        to: process.env.ADMIN_EMAIL || 'admin@yourdomain.com',
        subject: `🎉 New Order ${orderNumber} - ₦${totalAmount.toLocaleString()}`,
        react: NewOrderNotificationEmail({
          orderNumber,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim().toLowerCase(),
          customerPhone: customerPhone.trim(),
          totalAmount,
          orderDate,
          items: orderItemsData,
          shippingAddress: shippingAddress.trim(),
          notes: notes?.trim(),
          adminUrl,
        }),
      }),
    ]).catch((error) => {
      console.error('Email sending failed:', error);
      // Don't fail the order if email fails
    });

    return NextResponse.json(
      {
        orderId,
        orderNumber,
        totalAmount,
        status: 'PENDING',
        message: 'Order created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      customerPhone,
      shippingAddress,
      notes,
      bankAccountName,
      bankAccountNumber,
    } = body;

    // Check if order exists
    const existingOrder = await db
      .select()
      .from(orders)
      .where(eq(orders.id, parseInt(id)))
      .limit(1);

    if (existingOrder.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Build update object with only provided fields
    const updates: any = {
      updatedAt: new Date().toISOString(),
    };

    if (customerPhone !== undefined) {
      updates.customerPhone = customerPhone.trim();
    }

    if (shippingAddress !== undefined) {
      updates.shippingAddress = shippingAddress.trim();
    }

    if (notes !== undefined) {
      updates.notes = notes?.trim();
    }

    if (bankAccountName !== undefined) {
      updates.bankAccountName = bankAccountName?.trim();
    }

    if (bankAccountNumber !== undefined) {
      updates.bankAccountNumber = bankAccountNumber?.trim();
    }

    const updated = await db
      .update(orders)
      .set(updates)
      .where(eq(orders.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}