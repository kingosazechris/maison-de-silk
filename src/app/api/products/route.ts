import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { products, skus, productMedia, categories } from '@/db/schema';
import { eq, like, and, desc, asc, or, sql } from 'drizzle-orm';

const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    // Single product by slug
    if (slug) {
      const product = await db.select()
        .from(products)
        .where(eq(products.slug, slug))
        .limit(1);

      if (product.length === 0) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      // Get category
      let category = null;
      if (product[0].categoryId) {
        const categoryResult = await db.select()
          .from(categories)
          .where(eq(categories.id, product[0].categoryId))
          .limit(1);
        category = categoryResult.length > 0 ? categoryResult[0] : null;
      }

      // Get all SKUs
      const productSkus = await db.select()
        .from(skus)
        .where(eq(skus.productId, product[0].id));

      // Get all media ordered by sortOrder
      const media = await db.select()
        .from(productMedia)
        .where(eq(productMedia.productId, product[0].id))
        .orderBy(asc(productMedia.sortOrder));

      return NextResponse.json({
        product: product[0],
        category,
        skus: productSkus,
        media
      });
    }

    // List products with filtering
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '10'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');
    const categoryId = searchParams.get('categoryId');
    const featured = searchParams.get('featured');
    const published = searchParams.get('published');
    const sort = searchParams.get('sort') ?? 'createdAt';
    const order = searchParams.get('order') ?? 'desc';

    // Build where conditions
    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(products.name, `%${search}%`),
          like(products.description, `%${search}%`)
        )
      );
    }

    if (categoryId) {
      conditions.push(eq(products.categoryId, parseInt(categoryId)));
    }

    if (featured !== null && featured !== undefined) {
      conditions.push(eq(products.featured, featured === 'true'));
    }

    if (published !== null && published !== undefined) {
      conditions.push(eq(products.published, published === 'true'));
    }

    // Get products
    let query = db.select().from(products);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    const sortColumn = sort === 'name' ? products.name : products.createdAt;
    query = query.orderBy(order === 'asc' ? asc(sortColumn) : desc(sortColumn));

    const productsList = await query.limit(limit).offset(offset);

    // Enrich products with related data
    const enrichedProducts = await Promise.all(
      productsList.map(async (product) => {
        // Get category name
        let categoryName = null;
        if (product.categoryId) {
          const categoryResult = await db.select()
            .from(categories)
            .where(eq(categories.id, product.categoryId))
            .limit(1);
          categoryName = categoryResult.length > 0 ? categoryResult[0].name : null;
        }

        // Get price range from SKUs
        const productSkus = await db.select()
          .from(skus)
          .where(eq(skus.productId, product.id));

        let minPrice = null;
        let maxPrice = null;
        if (productSkus.length > 0) {
          const prices = productSkus.map(s => s.price);
          minPrice = Math.min(...prices);
          maxPrice = Math.max(...prices);
        }

        // Get first image
        const firstImage = await db.select()
          .from(productMedia)
          .where(and(
            eq(productMedia.productId, product.id),
            eq(productMedia.type, 'IMAGE')
          ))
          .orderBy(asc(productMedia.sortOrder))
          .limit(1);

        const imageUrl = firstImage.length > 0 ? firstImage[0].url : null;

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          categoryName,
          featured: product.featured,
          published: product.published,
          minPrice,
          maxPrice,
          imageUrl,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt
        };
      })
    );

    return NextResponse.json(enrichedProducts);
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, categoryId, featured, published } = body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return NextResponse.json({ 
        error: 'Product name is required',
        code: 'MISSING_NAME' 
      }, { status: 400 });
    }

    if (!description || description.trim() === '') {
      return NextResponse.json({ 
        error: 'Product description is required',
        code: 'MISSING_DESCRIPTION' 
      }, { status: 400 });
    }

    if (!categoryId) {
      return NextResponse.json({ 
        error: 'Category ID is required',
        code: 'MISSING_CATEGORY_ID' 
      }, { status: 400 });
    }

    // Validate category exists
    const categoryExists = await db.select()
      .from(categories)
      .where(eq(categories.id, parseInt(categoryId)))
      .limit(1);

    if (categoryExists.length === 0) {
      return NextResponse.json({ 
        error: 'Category not found',
        code: 'INVALID_CATEGORY_ID' 
      }, { status: 400 });
    }

    // Generate slug
    const slug = generateSlug(name.trim());

    // Check if slug already exists
    const slugExists = await db.select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (slugExists.length > 0) {
      return NextResponse.json({ 
        error: 'A product with this name already exists',
        code: 'DUPLICATE_SLUG' 
      }, { status: 400 });
    }

    const now = new Date().toISOString();

    const newProduct = await db.insert(products)
      .values({
        name: name.trim(),
        slug,
        description: description.trim(),
        categoryId: parseInt(categoryId),
        featured: featured ?? false,
        published: published ?? true,
        createdAt: now,
        updatedAt: now
      })
      .returning();

    return NextResponse.json(newProduct[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: 'Valid product ID is required',
        code: 'INVALID_ID' 
      }, { status: 400 });
    }

    // Check if product exists
    const existingProduct = await db.select()
      .from(products)
      .where(eq(products.id, parseInt(id)))
      .limit(1);

    if (existingProduct.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const body = await request.json();
    const { name, description, categoryId, featured, published } = body;

    // Validate category if provided
    if (categoryId) {
      const categoryExists = await db.select()
        .from(categories)
        .where(eq(categories.id, parseInt(categoryId)))
        .limit(1);

      if (categoryExists.length === 0) {
        return NextResponse.json({ 
          error: 'Category not found',
          code: 'INVALID_CATEGORY_ID' 
        }, { status: 400 });
      }
    }

    // Build update object
    const updates: any = {
      updatedAt: new Date().toISOString()
    };

    if (name !== undefined) {
      if (name.trim() === '') {
        return NextResponse.json({ 
          error: 'Product name cannot be empty',
          code: 'INVALID_NAME' 
        }, { status: 400 });
      }
      updates.name = name.trim();
      updates.slug = generateSlug(name.trim());

      // Check if new slug conflicts with another product
      const slugExists = await db.select()
        .from(products)
        .where(and(
          eq(products.slug, updates.slug),
          sql`${products.id} != ${parseInt(id)}`
        ))
        .limit(1);

      if (slugExists.length > 0) {
        return NextResponse.json({ 
          error: 'A product with this name already exists',
          code: 'DUPLICATE_SLUG' 
        }, { status: 400 });
      }
    }

    if (description !== undefined) {
      if (description.trim() === '') {
        return NextResponse.json({ 
          error: 'Product description cannot be empty',
          code: 'INVALID_DESCRIPTION' 
        }, { status: 400 });
      }
      updates.description = description.trim();
    }

    if (categoryId !== undefined) {
      updates.categoryId = parseInt(categoryId);
    }

    if (featured !== undefined) {
      updates.featured = featured;
    }

    if (published !== undefined) {
      updates.published = published;
    }

    const updatedProduct = await db.update(products)
      .set(updates)
      .where(eq(products.id, parseInt(id)))
      .returning();

    return NextResponse.json(updatedProduct[0]);
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: 'Valid product ID is required',
        code: 'INVALID_ID' 
      }, { status: 400 });
    }

    // Check if product exists
    const existingProduct = await db.select()
      .from(products)
      .where(eq(products.id, parseInt(id)))
      .limit(1);

    if (existingProduct.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Delete related records first
    await db.delete(productMedia)
      .where(eq(productMedia.productId, parseInt(id)));

    await db.delete(skus)
      .where(eq(skus.productId, parseInt(id)));

    // Delete the product
    const deleted = await db.delete(products)
      .where(eq(products.id, parseInt(id)))
      .returning();

    return NextResponse.json({ 
      message: 'Product deleted successfully',
      deletedId: parseInt(id)
    });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}