import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { categories, products } from '@/db/schema';
import { eq, like, asc, sql } from 'drizzle-orm';

const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const categoryId = parseInt(id);
      if (isNaN(categoryId)) {
        return NextResponse.json({ 
          error: "Valid ID is required",
          code: "INVALID_ID" 
        }, { status: 400 });
      }

      const category = await db.select()
        .from(categories)
        .where(eq(categories.id, categoryId))
        .limit(1);

      if (category.length === 0) {
        return NextResponse.json({ error: 'Category not found' }, { status: 404 });
      }

      const productCountResult = await db.select({ count: sql<number>`count(*)` })
        .from(products)
        .where(eq(products.categoryId, categoryId));

      const productCount = productCountResult[0]?.count || 0;

      return NextResponse.json({
        ...category[0],
        productCount
      }, { status: 200 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');

    let query = db.select().from(categories);

    if (search) {
      query = query.where(like(categories.name, `%${search}%`));
    }

    const results = await query
      .orderBy(asc(categories.name))
      .limit(limit)
      .offset(offset);

    const categoriesWithCounts = await Promise.all(
      results.map(async (category) => {
        const productCountResult = await db.select({ count: sql<number>`count(*)` })
          .from(products)
          .where(eq(products.categoryId, category.id));

        const productCount = productCountResult[0]?.count || 0;

        return {
          ...category,
          productCount
        };
      })
    );

    return NextResponse.json(categoriesWithCounts, { status: 200 });
  } catch (error: any) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, imageUrl } = body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json({ 
        error: "Name is required and must be a non-empty string",
        code: "INVALID_NAME" 
      }, { status: 400 });
    }

    const slug = generateSlug(name.trim());

    const existingByName = await db.select()
      .from(categories)
      .where(eq(categories.name, name.trim()))
      .limit(1);

    if (existingByName.length > 0) {
      return NextResponse.json({ 
        error: "Category with this name already exists",
        code: "DUPLICATE_NAME" 
      }, { status: 400 });
    }

    const existingBySlug = await db.select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    if (existingBySlug.length > 0) {
      return NextResponse.json({ 
        error: "Category with this slug already exists",
        code: "DUPLICATE_SLUG" 
      }, { status: 400 });
    }

    const now = new Date().toISOString();

    const newCategory = await db.insert(categories)
      .values({
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        imageUrl: imageUrl?.trim() || null,
        createdAt: now,
        updatedAt: now
      })
      .returning();

    return NextResponse.json(newCategory[0], { status: 201 });
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    const categoryId = parseInt(id);

    const existing = await db.select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const body = await request.json();
    const { name, description, imageUrl } = body;

    const updates: any = {
      updatedAt: new Date().toISOString()
    };

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json({ 
          error: "Name must be a non-empty string",
          code: "INVALID_NAME" 
        }, { status: 400 });
      }

      const trimmedName = name.trim();

      if (trimmedName !== existing[0].name) {
        const existingByName = await db.select()
          .from(categories)
          .where(eq(categories.name, trimmedName))
          .limit(1);

        if (existingByName.length > 0 && existingByName[0].id !== categoryId) {
          return NextResponse.json({ 
            error: "Category with this name already exists",
            code: "DUPLICATE_NAME" 
          }, { status: 400 });
        }

        const newSlug = generateSlug(trimmedName);
        const existingBySlug = await db.select()
          .from(categories)
          .where(eq(categories.slug, newSlug))
          .limit(1);

        if (existingBySlug.length > 0 && existingBySlug[0].id !== categoryId) {
          return NextResponse.json({ 
            error: "Category with this slug already exists",
            code: "DUPLICATE_SLUG" 
          }, { status: 400 });
        }

        updates.name = trimmedName;
        updates.slug = newSlug;
      }
    }

    if (description !== undefined) {
      updates.description = description?.trim() || null;
    }

    if (imageUrl !== undefined) {
      updates.imageUrl = imageUrl?.trim() || null;
    }

    const updated = await db.update(categories)
      .set(updates)
      .where(eq(categories.id, categoryId))
      .returning();

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error: any) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    const categoryId = parseInt(id);

    const existing = await db.select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const productCountResult = await db.select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.categoryId, categoryId));

    const productCount = productCountResult[0]?.count || 0;

    if (productCount > 0) {
      return NextResponse.json({ 
        error: "Cannot delete category with existing products",
        code: "CATEGORY_HAS_PRODUCTS" 
      }, { status: 400 });
    }

    const deleted = await db.delete(categories)
      .where(eq(categories.id, categoryId))
      .returning();

    return NextResponse.json({ 
      message: 'Category deleted successfully',
      deletedId: categoryId,
      deleted: deleted[0]
    }, { status: 200 });
  } catch (error: any) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error.message 
    }, { status: 500 });
  }
}