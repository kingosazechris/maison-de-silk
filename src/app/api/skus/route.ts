import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { skus, products } from '@/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get('productId');
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    // Validate productId is provided
    if (!productId) {
      return NextResponse.json(
        { 
          error: 'Product ID is required',
          code: 'MISSING_PRODUCT_ID'
        },
        { status: 400 }
      );
    }

    // Validate productId is a valid integer
    const parsedProductId = parseInt(productId);
    if (isNaN(parsedProductId)) {
      return NextResponse.json(
        { 
          error: 'Product ID must be a valid integer',
          code: 'INVALID_PRODUCT_ID'
        },
        { status: 400 }
      );
    }

    // Fetch SKUs for the product
    const results = await db.select()
      .from(skus)
      .where(eq(skus.productId, parsedProductId))
      .orderBy(desc(skus.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });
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
    const { productId, sku, variantName, price, compareAtPrice, stock } = body;

    // Validate required fields
    if (!productId || !sku || price === undefined || stock === undefined) {
      return NextResponse.json(
        {
          error: 'Missing required fields: productId, sku, price, and stock are required',
          code: 'MISSING_REQUIRED_FIELDS'
        },
        { status: 400 }
      );
    }

    // Validate productId is a valid integer
    const parsedProductId = parseInt(productId);
    if (isNaN(parsedProductId)) {
      return NextResponse.json(
        {
          error: 'Product ID must be a valid integer',
          code: 'INVALID_PRODUCT_ID'
        },
        { status: 400 }
      );
    }

    // Validate productId exists in products table
    const productExists = await db.select()
      .from(products)
      .where(eq(products.id, parsedProductId))
      .limit(1);

    if (productExists.length === 0) {
      return NextResponse.json(
        {
          error: 'Product does not exist',
          code: 'INVALID_PRODUCT_ID'
        },
        { status: 400 }
      );
    }

    // Sanitize and validate sku
    const trimmedSku = sku.trim();
    if (!trimmedSku) {
      return NextResponse.json(
        {
          error: 'SKU cannot be empty',
          code: 'MISSING_REQUIRED_FIELDS'
        },
        { status: 400 }
      );
    }

    // Validate sku is unique
    const skuExists = await db.select()
      .from(skus)
      .where(eq(skus.sku, trimmedSku))
      .limit(1);

    if (skuExists.length > 0) {
      return NextResponse.json(
        {
          error: 'SKU already exists',
          code: 'DUPLICATE_SKU'
        },
        { status: 400 }
      );
    }

    // Validate price
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        {
          error: 'Price must be a positive number',
          code: 'INVALID_PRICE'
        },
        { status: 400 }
      );
    }

    // Validate stock
    const parsedStock = parseInt(stock);
    if (isNaN(parsedStock) || parsedStock < 0) {
      return NextResponse.json(
        {
          error: 'Stock must be a non-negative integer',
          code: 'INVALID_STOCK'
        },
        { status: 400 }
      );
    }

    // Validate compareAtPrice if provided
    let parsedCompareAtPrice = null;
    if (compareAtPrice !== undefined && compareAtPrice !== null) {
      parsedCompareAtPrice = parseFloat(compareAtPrice);
      if (isNaN(parsedCompareAtPrice)) {
        return NextResponse.json(
          {
            error: 'Compare at price must be a valid number',
            code: 'INVALID_PRICE'
          },
          { status: 400 }
        );
      }
    }

    // Prepare insert data
    const now = new Date().toISOString();
    const insertData: any = {
      productId: parsedProductId,
      sku: trimmedSku,
      price: parsedPrice,
      stock: parsedStock,
      createdAt: now,
      updatedAt: now
    };

    if (variantName) {
      insertData.variantName = variantName.trim();
    }

    if (parsedCompareAtPrice !== null) {
      insertData.compareAtPrice = parsedCompareAtPrice;
    }

    // Insert new SKU
    const newSku = await db.insert(skus)
      .values(insertData)
      .returning();

    return NextResponse.json(newSku[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Validate id is provided
    if (!id) {
      return NextResponse.json(
        {
          error: 'SKU ID is required',
          code: 'MISSING_ID'
        },
        { status: 400 }
      );
    }

    // Validate id is a valid integer
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) {
      return NextResponse.json(
        {
          error: 'SKU ID must be a valid integer',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Check if SKU exists
    const existingSku = await db.select()
      .from(skus)
      .where(eq(skus.id, parsedId))
      .limit(1);

    if (existingSku.length === 0) {
      return NextResponse.json(
        { error: 'SKU not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { sku, variantName, price, compareAtPrice, stock } = body;

    const updates: any = {
      updatedAt: new Date().toISOString()
    };

    // Validate and update sku if provided
    if (sku !== undefined) {
      const trimmedSku = sku.trim();
      if (!trimmedSku) {
        return NextResponse.json(
          {
            error: 'SKU cannot be empty',
            code: 'INVALID_SKU'
          },
          { status: 400 }
        );
      }

      // Check if new sku is unique (not used by another SKU)
      if (trimmedSku !== existingSku[0].sku) {
        const skuExists = await db.select()
          .from(skus)
          .where(and(
            eq(skus.sku, trimmedSku),
            sql`${skus.id} != ${parsedId}`
          ))
          .limit(1);

        if (skuExists.length > 0) {
          return NextResponse.json(
            {
              error: 'SKU already exists',
              code: 'DUPLICATE_SKU'
            },
            { status: 400 }
          );
        }
      }

      updates.sku = trimmedSku;
    }

    // Validate and update variantName if provided
    if (variantName !== undefined) {
      updates.variantName = variantName ? variantName.trim() : null;
    }

    // Validate and update price if provided
    if (price !== undefined) {
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return NextResponse.json(
          {
            error: 'Price must be a positive number',
            code: 'INVALID_PRICE'
          },
          { status: 400 }
        );
      }
      updates.price = parsedPrice;
    }

    // Validate and update compareAtPrice if provided
    if (compareAtPrice !== undefined) {
      if (compareAtPrice === null) {
        updates.compareAtPrice = null;
      } else {
        const parsedCompareAtPrice = parseFloat(compareAtPrice);
        if (isNaN(parsedCompareAtPrice)) {
          return NextResponse.json(
            {
              error: 'Compare at price must be a valid number',
              code: 'INVALID_PRICE'
            },
            { status: 400 }
          );
        }
        updates.compareAtPrice = parsedCompareAtPrice;
      }
    }

    // Validate and update stock if provided
    if (stock !== undefined) {
      const parsedStock = parseInt(stock);
      if (isNaN(parsedStock) || parsedStock < 0) {
        return NextResponse.json(
          {
            error: 'Stock must be a non-negative integer',
            code: 'INVALID_STOCK'
          },
          { status: 400 }
        );
      }
      updates.stock = parsedStock;
    }

    // Update SKU
    const updated = await db.update(skus)
      .set(updates)
      .where(eq(skus.id, parsedId))
      .returning();

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Validate id is provided
    if (!id) {
      return NextResponse.json(
        {
          error: 'SKU ID is required',
          code: 'MISSING_ID'
        },
        { status: 400 }
      );
    }

    // Validate id is a valid integer
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) {
      return NextResponse.json(
        {
          error: 'SKU ID must be a valid integer',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Check if SKU exists
    const existingSku = await db.select()
      .from(skus)
      .where(eq(skus.id, parsedId))
      .limit(1);

    if (existingSku.length === 0) {
      return NextResponse.json(
        { error: 'SKU not found' },
        { status: 404 }
      );
    }

    // Delete SKU
    const deleted = await db.delete(skus)
      .where(eq(skus.id, parsedId))
      .returning();

    return NextResponse.json(
      {
        message: 'SKU deleted successfully',
        deletedId: parsedId,
        deleted: deleted[0]
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}