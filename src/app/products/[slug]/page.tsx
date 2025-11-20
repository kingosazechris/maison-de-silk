"use client"

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/hooks/use-cart';
import { toast } from 'sonner';
import { ShoppingCart, ChevronLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface SKU {
  id: number;
  sku: string;
  variantName: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  categoryId: number;
  featured: boolean;
  published: boolean;
  category: {
    id: number;
    name: string;
    slug: string;
  } | null;
  skus: SKU[];
  media: Array<{
    id: number;
    url: string;
    type: string;
    sortOrder: number;
  }>;
}

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (!res.ok) {
          setProduct(null);
          return;
        }
        const data = await res.json();
        setProduct(data);
        if (data.skus && data.skus.length > 0) {
          setSelectedSku(data.skus[0]);
        }
      } catch (error) {
        console.error('Failed to fetch product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-12">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <Skeleton className="w-full aspect-square" />
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="aspect-square" />
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleAddToCart = () => {
    if (!selectedSku) {
      toast.error('Please select a variant');
      return;
    }

    if (selectedSku.stock < quantity) {
      toast.error('Not enough stock available');
      return;
    }

    addToCart({
      skuId: selectedSku.id,
      productId: product.id,
      productName: product.name,
      variantName: selectedSku.variantName,
      price: selectedSku.price,
      imageUrl: product.media[0]?.url || null,
      quantity,
    });

    toast.success('Added to cart!');
  };

  const images = product.media.filter(m => m.type === 'IMAGE');

  return (
    <div className="container py-12">
      <Button variant="ghost" asChild className="mb-6">
        <Link href={product.category ? `/category/${product.category.slug}` : '/'}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to {product.category?.name || 'Products'}
        </Link>
      </Button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg border">
            <Image
              src={images[selectedImage]?.url || 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80'}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {images.map((image, idx) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === idx ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <Image
                    src={image.url}
                    alt={`${product.name} - Image ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          {product.category && (
            <Link
              href={`/category/${product.category.slug}`}
              className="text-sm text-muted-foreground hover:text-foreground uppercase tracking-wide"
            >
              {product.category.name}
            </Link>
          )}

          <div>
            <h1 className="font-serif text-4xl font-bold mb-2">{product.name}</h1>
            {product.featured && (
              <Badge variant="secondary" className="mb-4">
                Featured
              </Badge>
            )}
          </div>

          {selectedSku && (
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <p className="text-3xl font-bold">{formatPrice(selectedSku.price)}</p>
                {selectedSku.compareAtPrice && (
                  <p className="text-lg text-muted-foreground line-through">
                    {formatPrice(selectedSku.compareAtPrice)}
                  </p>
                )}
              </div>
              {selectedSku.stock <= 10 && selectedSku.stock > 0 && (
                <p className="text-sm text-orange-600">
                  Only {selectedSku.stock} left in stock
                </p>
              )}
              {selectedSku.stock === 0 && (
                <p className="text-sm text-destructive">Out of stock</p>
              )}
            </div>
          )}

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          {/* Variant Selection */}
          {product.skus.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Variant</label>
              <Select
                value={selectedSku?.id.toString()}
                onValueChange={(value) => {
                  const sku = product.skus.find((s) => s.id === parseInt(value));
                  if (sku) setSelectedSku(sku);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a variant" />
                </SelectTrigger>
                <SelectContent>
                  {product.skus.map((sku) => (
                    <SelectItem key={sku.id} value={sku.id.toString()}>
                      {sku.variantName} - {formatPrice(sku.price)}
                      {sku.stock === 0 && ' (Out of stock)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quantity</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setQuantity(Math.min(selectedSku?.stock || 1, quantity + 1))
                }
                disabled={!selectedSku || quantity >= selectedSku.stock}
              >
                +
              </Button>
            </div>
          </div>

          {/* Add to Cart */}
          <Button
            size="lg"
            className="w-full"
            onClick={handleAddToCart}
            disabled={!selectedSku || selectedSku.stock === 0}
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            {selectedSku?.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>

          {/* Product Details */}
          <div className="border-t pt-6 space-y-4">
            <h3 className="font-medium">Product Details</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• 100% Pure Mulberry Silk</li>
              <li>• Hypoallergenic and gentle on skin</li>
              <li>• Temperature regulating</li>
              <li>• Hand wash or dry clean only</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
