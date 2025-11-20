import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { products, categories, skus, productMedia } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    // Determine if slug is an ID (numeric) or slug (string)
    const isNumeric = /^\d+$/.test(slug);
    
    let product;
    if (isNumeric) {
      // Fetch by ID
      const productId = parseInt(slug);
      product = await db.select()
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);
    } else {
      // Fetch by slug
      product = await db.select()
        .from(products)
        .where(eq(products.slug, slug))
        .limit(1);
    }

    if (product.length === 0) {
      return NextResponse.json(
        { 
          error: "Product not found",
          code: "PRODUCT_NOT_FOUND" 
        },
        { status: 404 }
      );
    }

    const productData = product[0];

    // Fetch category data if categoryId exists
    let categoryData = null;
    if (productData.categoryId) {
      const category = await db.select()
        .from(categories)
        .where(eq(categories.id, productData.categoryId))
        .limit(1);

      if (category.length > 0) {
        categoryData = {
          id: category[0].id,
          name: category[0].name,
          slug: category[0].slug,
          description: category[0].description,
          imageUrl: category[0].imageUrl
        };
      }
    }

    // Fetch all SKUs for the product ordered by price ASC
    const productSkus = await db.select()
      .from(skus)
      .where(eq(skus.productId, productData.id))
      .orderBy(asc(skus.price));

    // Fetch all media for the product ordered by sortOrder ASC
    const productMediaItems = await db.select()
      .from(productMedia)
      .where(eq(productMedia.productId, productData.id))
      .orderBy(asc(productMedia.sortOrder));

    // Construct complete response object
    const response = {
      id: productData.id,
      name: productData.name,
      slug: productData.slug,
      description: productData.description,
      categoryId: productData.categoryId,
      featured: productData.featured,
      published: productData.published,
      createdAt: productData.createdAt,
      updatedAt: productData.updatedAt,
      category: categoryData,
      skus: productSkus.map(sku => ({
        id: sku.id,
        sku: sku.sku,
        variantName: sku.variantName,
        price: sku.price,
        compareAtPrice: sku.compareAtPrice,
        stock: sku.stock,
        createdAt: sku.createdAt,
        updatedAt: sku.updatedAt
      })),
      media: productMediaItems.map(media => ({
        id: media.id,
        url: media.url,
        type: media.type,
        sortOrder: media.sortOrder,
        createdAt: media.createdAt
      }))
    };

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('GET product error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic';
