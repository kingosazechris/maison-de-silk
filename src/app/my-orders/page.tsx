"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, Loader2, ShoppingBag, Calendar, DollarSign, Eye } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function MyOrdersPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = useSession();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionLoading && !session?.user) {
      router.push('/login?redirect=/my-orders');
      return;
    }

    if (session?.user) {
      fetchOrders();
    }
  }, [session, sessionLoading, router]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("bearer_token");
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/orders?userId=${session?.user?.id}&limit=50`, {
        headers,
      });

      if (!res.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-500',
      PAYMENT_SUBMITTED: 'bg-blue-500',
      PAYMENT_VERIFIED: 'bg-green-500',
      PROCESSING: 'bg-purple-500',
      SHIPPED: 'bg-indigo-500',
      DELIVERED: 'bg-green-600',
      CANCELLED: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (sessionLoading || loading) {
    return (
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <ShoppingBag className="h-8 w-8 text-primary" />
            <h1 className="font-serif text-4xl font-bold">My Orders</h1>
          </div>
          <p className="text-muted-foreground">
            View and track all your orders in one place
          </p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Package className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="font-serif text-2xl font-bold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">
                Start shopping to see your orders here
              </p>
              <Button asChild>
                <Link href="/">Browse Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">
                        Order #{order.orderNumber}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(order.createdAt)}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      {order.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                      <p className="font-semibold flex items-center gap-1.5">
                        <DollarSign className="h-4 w-4" />
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Items</p>
                      <p className="font-semibold flex items-center gap-1.5">
                        <Package className="h-4 w-4" />
                        {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Customer</p>
                      <p className="font-semibold truncate">{order.customerName}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="default" size="sm" asChild className="flex-1 sm:flex-none">
                      <Link href={`/track-order?orderNumber=${order.orderNumber}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Link>
                    </Button>
                    {order.status === 'PENDING' && (
                      <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none">
                        <Link href={`/order-confirmation/${order.orderNumber}`}>
                          Upload Receipt
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Help Section */}
        <Card className="mt-8 bg-muted/50">
          <CardContent className="py-6">
            <p className="text-center text-sm text-muted-foreground">
              Need help with an order?{' '}
              <Link href="/contact" className="text-primary hover:underline font-medium">
                Contact our support team
              </Link>
              {' '}or{' '}
              <Link href="/track-order" className="text-primary hover:underline font-medium">
                track any order by number
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
