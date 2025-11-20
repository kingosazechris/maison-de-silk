import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, orderItems, products, categories, users, skus } from '@/db/schema';
import { eq, sql, desc, lt, and, notInArray, count } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Execute all queries in parallel for better performance
    const [
      totalRevenueResult,
      totalOrdersResult,
      pendingOrdersResult,
      ordersByStatusResult,
      recentOrdersResult,
      totalProductsResult,
      totalCategoriesResult,
      totalCustomersResult,
      lowStockItemsResult,
      revenueByDayResult
    ] = await Promise.all([
      // Total Revenue - SUM of totalAmount from orders WHERE status NOT IN ('CANCELLED', 'PENDING')
      db.select({
        revenue: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`
      })
      .from(orders)
      .where(notInArray(orders.status, ['CANCELLED', 'PENDING'])),

      // Total Orders - COUNT of all orders
      db.select({
        count: count()
      })
      .from(orders),

      // Pending Orders - COUNT of orders WHERE status = 'PENDING'
      db.select({
        count: count()
      })
      .from(orders)
      .where(eq(orders.status, 'PENDING')),

      // Orders by Status - COUNT grouped by status
      db.select({
        status: orders.status,
        count: count()
      })
      .from(orders)
      .groupBy(orders.status),

      // Recent Orders - Last 5 orders ordered by createdAt DESC
      db.select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        totalAmount: orders.totalAmount,
        status: orders.status,
        createdAt: orders.createdAt
      })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(5),

      // Total Products - COUNT of products WHERE published = true
      db.select({
        count: count()
      })
      .from(products)
      .where(eq(products.published, true)),

      // Total Categories - COUNT of categories
      db.select({
        count: count()
      })
      .from(categories),

      // Total Customers - COUNT of users WHERE role = 'CUSTOMER'
      db.select({
        count: count()
      })
      .from(users)
      .where(eq(users.role, 'CUSTOMER')),

      // Low Stock Items - SKUs WHERE stock < 10
      db.select({
        id: skus.id,
        sku: skus.sku,
        variantName: skus.variantName,
        stock: skus.stock,
        productId: skus.productId
      })
      .from(skus)
      .where(lt(skus.stock, 10))
      .limit(10),

      // Revenue by Day (last 7 days) - GROUP by date, SUM totalAmount
      db.select({
        date: sql<string>`DATE(${orders.createdAt})`,
        revenue: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`
      })
      .from(orders)
      .where(
        and(
          notInArray(orders.status, ['CANCELLED', 'PENDING']),
          sql`DATE(${orders.createdAt}) >= DATE('now', '-7 days')`
        )
      )
      .groupBy(sql`DATE(${orders.createdAt})`)
      .orderBy(sql`DATE(${orders.createdAt}) ASC`)
    ]);

    // Process orders by status into the required format
    const ordersByStatus: Record<string, number> = {
      PENDING: 0,
      PAYMENT_SUBMITTED: 0,
      PAYMENT_VERIFIED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0
    };

    ordersByStatusResult.forEach((row: { status: string; count: number }) => {
      ordersByStatus[row.status] = row.count;
    });

    // Format response
    const statistics = {
      totalRevenue: totalRevenueResult[0]?.revenue || 0,
      totalOrders: totalOrdersResult[0]?.count || 0,
      pendingOrders: pendingOrdersResult[0]?.count || 0,
      ordersByStatus,
      recentOrders: recentOrdersResult,
      totalProducts: totalProductsResult[0]?.count || 0,
      totalCategories: totalCategoriesResult[0]?.count || 0,
      totalCustomers: totalCustomersResult[0]?.count || 0,
      lowStockItems: lowStockItemsResult,
      revenueByDay: revenueByDayResult
    };

    return NextResponse.json(statistics, { status: 200 });

  } catch (error: any) {
    console.error('GET dashboard statistics error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}