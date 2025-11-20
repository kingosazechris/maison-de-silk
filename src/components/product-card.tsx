"use client"

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  id: number;
  name: string;
  slug: string;
  categoryName: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  imageUrl: string | null;
  featured?: boolean;
}

export function ProductCard({
  name,
  slug,
  categoryName,
  minPrice,
  maxPrice,
  imageUrl,
  featured,
}: ProductCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const priceDisplay = minPrice && maxPrice
    ? minPrice === maxPrice
      ? formatPrice(minPrice)
      : `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
    : 'Price not available';

  return (
    <Link href={`/products/${slug}`}>
      <Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <CardContent className="p-0 relative aspect-square">
          <Image
            src={imageUrl || 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80'}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {featured && (
            <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
              Featured
            </Badge>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-start p-4 gap-2">
          {categoryName && (
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {categoryName}
            </p>
          )}
          <h3 className="font-medium text-base group-hover:text-primary transition-colors">
            {name}
          </h3>
          <p className="text-sm font-semibold">{priceDisplay}</p>
        </CardFooter>
      </Card>
    </Link>
  );
}
