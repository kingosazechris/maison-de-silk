import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/product-card';
import { Metadata } from 'next';

async function getCategoryBySlug(slug: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/categories?limit=100`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const categories = await res.json();
    return categories.find((cat: any) => cat.slug === slug);
  } catch (error) {
    console.error('Failed to fetch category:', error);
    return null;
  }
}

async function getProductsByCategory(categoryId: number) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products?categoryId=${categoryId}&published=true&limit=50`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);

  if (!category) {
    return {
      title: 'Category Not Found',
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://maisondesilk.com';
  const description = category.description || `Shop luxury silk ${category.name.toLowerCase()} at Maison de Silk. Discover our premium collection of elegant silk products.`;

  return {
    title: `${category.name} - Luxury Silk Products`,
    description,
    openGraph: {
      title: `${category.name} | Maison de Silk`,
      description,
      url: `${baseUrl}/category/${category.slug}`,
      type: 'website',
      images: [
        {
          url: 'https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg',
          width: 1200,
          height: 630,
          alt: `${category.name} - Maison de Silk`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${category.name} | Maison de Silk`,
      description,
    },
    alternates: {
      canonical: `${baseUrl}/category/${category.slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: { slug: string };
}) {
  const category = await getCategoryBySlug(params.slug);

  if (!category) {
    notFound();
  }

  const products = await getProductsByCategory(category.id);

  return (
    <div className="container py-12">
      <div className="mb-12">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-lg text-muted-foreground max-w-3xl">
            {category.description}
          </p>
        )}
        <p className="text-sm text-muted-foreground mt-4">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product: any) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">
            No products available in this category yet.
          </p>
        </div>
      )}
    </div>
  );
}