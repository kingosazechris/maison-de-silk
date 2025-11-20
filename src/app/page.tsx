"use client";

// v1.0.3 - Fixed GitHub repository conflict by removing old [identifier] folder

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { ShoppingCart, Lock, Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const productsPerPage = 8;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch(`/api/products${activeCategory !== "all" ? `?category=${activeCategory}` : ""}`),
          fetch("/api/categories"),
        ]);

        if (productsRes.ok) {
          const productsData = await productsRes.json();
          setProducts(productsData);
        }
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeCategory]);

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(products.length / productsPerPage);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Thank you for subscribing! We'll keep you updated on new arrivals and exclusive offers.");
    setEmail("");
  };

  const calculateDiscount = (price: number, compareAtPrice: number | null) => {
    if (!compareAtPrice || compareAtPrice <= price) return null;
    const discount = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
    return discount;
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Elegant Hero Section - Smaller & Refined */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-16 border-b">
        <div className="container text-center space-y-6">
          <Image
            src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg"
            alt="Maison de Silk"
            width={180}
            height={72}
            className="mx-auto"
            priority
          />
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground font-light">
            Where Comfort Meets Couture
          </p>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="bg-card border-b sticky top-[73px] z-40 backdrop-blur-sm">
        <div className="container">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-3">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-2 text-sm whitespace-nowrap transition-all rounded-md ${
                activeCategory === "all"
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.slug)}
                className={`px-5 py-2 text-sm whitespace-nowrap transition-all rounded-md ${
                  activeCategory === category.slug
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="container py-16 flex-1">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4 animate-pulse">
                <div className="aspect-square bg-muted rounded-lg" />
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : currentProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {currentProducts.map((product) => {
              const discount = calculateDiscount(product.price, product.compareAtPrice);
              const isOutOfStock = product.stock === 0;
              const price = product.price || 0;
              const comparePrice = product.compareAtPrice || 0;

              return (
                <div key={product.id} className="group space-y-4">
                  <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={product.imageUrl || "/placeholder.jpg"}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discount && (
                      <div className="absolute top-2 right-2 bg-destructive text-white text-xs px-2 py-1 rounded-md font-medium">
                        -{discount}%
                      </div>
                    )}
                  </Link>

                  <div className="space-y-2">
                    <h3 className="font-medium text-sm">
                      {product.name}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-base">
                        ₦{price.toLocaleString()}
                      </span>
                      {comparePrice > price && (
                        <span className="text-xs text-muted-foreground line-through">
                          ₦{comparePrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {isOutOfStock ? (
                      <Button
                        disabled
                        variant="outline"
                        className="w-full cursor-not-allowed opacity-60"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Out of Stock
                      </Button>
                    ) : (
                      <Button asChild className="w-full">
                        <Link href={`/products/${product.slug}`}>
                          Select Options
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground">No products available at the moment.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-16">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              ←
            </Button>

            {[...Array(totalPages)].map((_, i) => (
              <Button
                key={i + 1}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="icon"
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </Button>
            ))}

            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              →
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}