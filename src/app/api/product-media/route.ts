import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { productMedia, products } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required', code: 'MISSING_PRODUCT_ID' },
        { status: 400 }
      );
    }

    if (isNaN(parseInt(productId))) {
      return NextResponse.json(
        { error: 'Valid Product ID is required', code: 'INVALID_PRODUCT_ID' },
        { status: 400 }
      );
    }

    const media = await db
      .select()
      .from(productMedia)
      .where(eq(productMedia.productId, parseInt(productId)))
      .orderBy(asc(productMedia.sortOrder));

    return NextResponse.json(media);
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
    const { productId, url, type, sortOrder } = body;

    if (!productId || !url || !type) {
      return NextResponse.json(
        {
          error: 'Product ID, URL, and type are required',
          code: 'MISSING_REQUIRED_FIELDS',
        },
        { status: 400 }
      );
    }

    if (isNaN(parseInt(productId))) {
      return NextResponse.json(
        { error: 'Valid Product ID is required', code: 'INVALID_PRODUCT_ID' },
        { status: 400 }
      );
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      return NextResponse.json(
        { error: 'URL cannot be empty', code: 'INVALID_URL' },
        { status: 400 }
      );
    }

    if (type !== 'IMAGE' && type !== 'VIDEO') {
      return NextResponse.json(
        { error: 'Type must be either IMAGE or VIDEO', code: 'INVALID_TYPE' },
        { status: 400 }
      );
    }

    const product = await db
      .select()
      .from(products)
      .where(eq(products.id, parseInt(productId)))
      .limit(1);

    if (product.length === 0) {
      return NextResponse.json(
        { error: 'Product not found', code: 'INVALID_PRODUCT_ID' },
        { status: 400 }
      );
    }

    const newMedia = await db
      .insert(productMedia)
      .values({
        productId: parseInt(productId),
        url: trimmedUrl,
        type: type,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : 0,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newMedia[0], { status: 201 });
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

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { sortOrder } = body;

    if (sortOrder === undefined) {
      return NextResponse.json(
        { error: 'Sort order is required', code: 'MISSING_SORT_ORDER' },
        { status: 400 }
      );
    }

    const parsedSortOrder = parseInt(sortOrder);
    if (isNaN(parsedSortOrder) || parsedSortOrder < 0) {
      return NextResponse.json(
        {
          error: 'Sort order must be a non-negative number',
          code: 'INVALID_SORT_ORDER',
        },
        { status: 400 }
      );
    }

    const existingMedia = await db
      .select()
      .from(productMedia)
      .where(eq(productMedia.id, parseInt(id)))
      .limit(1);

    if (existingMedia.length === 0) {
      return NextResponse.json(
        { error: 'Media not found', code: 'MEDIA_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updated = await db
      .update(productMedia)
      .set({
        sortOrder: parsedSortOrder,
      })
      .where(eq(productMedia.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated[0]);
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

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const existingMedia = await db
      .select()
      .from(productMedia)
      .where(eq(productMedia.id, parseInt(id)))
      .limit(1);

    if (existingMedia.length === 0) {
      return NextResponse.json(
        { error: 'Media not found', code: 'MEDIA_NOT_FOUND' },
        { status: 404 }
      );
    }

    const deleted = await db
      .delete(productMedia)
      .where(eq(productMedia.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      message: 'Media deleted successfully',
      deletedId: parseInt(id),
      deletedMedia: deleted[0],
    });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}