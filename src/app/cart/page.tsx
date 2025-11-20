"use client"

import { useCart } from '@/hooks/use-cart';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Trash2, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, total, itemCount } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  if (itemCount === 0) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <ShoppingBag className="mx-auto h-24 w-24 text-muted-foreground" />
          <h1 className="font-serif text-3xl font-bold">Your cart is empty</h1>
          <p className="text-muted-foreground">
            Start shopping to add items to your cart
          </p>
          <Button size="lg" asChild>
            <Link href="/">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <h1 className="font-serif text-4xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.skuId}
              className="flex gap-4 p-4 border rounded-lg"
            >
              <div className="relative w-24 h-24 flex-shrink-0">
                <Image
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=200&q=80'}
                  alt={item.productName}
                  fill
                  className="object-cover rounded"
                />
              </div>

              <div className="flex-1 space-y-2">
                <div>
                  <h3 className="font-medium">{item.productName}</h3>
                  {item.variantName && (
                    <p className="text-sm text-muted-foreground">
                      {item.variantName}
                    </p>
                  )}
                </div>

                <p className="font-semibold">{formatPrice(item.price)}</p>

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.skuId, item.quantity - 1)}
                  >
                    -
                  </Button>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(item.skuId, parseInt(e.target.value) || 1)
                    }
                    className="w-16 text-center"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.skuId, item.quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFromCart(item.skuId)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
                <p className="font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-lg p-6 sticky top-20 space-y-4">
            <h2 className="font-serif text-2xl font-bold">Order Summary</h2>
            
            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <Button size="lg" className="w-full" asChild>
              <Link href="/checkout">Proceed to Checkout</Link>
            </Button>

            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link href="/">Continue Shopping</Link>
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Secure checkout • Bank transfer payment
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
