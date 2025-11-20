"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Search, Package, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!orderNumber.trim()) {
      toast.error('Please enter an order number');
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/orders?orderNumber=${orderNumber.trim()}`);
      
      if (!res.ok) {
        setOrder(null);
        toast.error('Order not found');
        return;
      }

      const data = await res.json();
      setOrder(data.order);
    } catch (error) {
      console.error('Search error:', error);
      setOrder(null);
      toast.error('Failed to search order');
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

  const getStatusSteps = (currentStatus: string) => {
    const allStatuses = [
      { key: 'PENDING', label: 'Order Placed', description: 'Your order has been received' },
      { key: 'PAYMENT_SUBMITTED', label: 'Payment Submitted', description: 'Payment receipt uploaded' },
      { key: 'PAYMENT_VERIFIED', label: 'Payment Verified', description: 'Payment confirmed by our team' },
      { key: 'PROCESSING', label: 'Processing', description: 'Preparing your order' },
      { key: 'SHIPPED', label: 'Shipped', description: 'Your order is on the way' },
      { key: 'DELIVERED', label: 'Delivered', description: 'Order delivered successfully' },
    ];

    const currentIndex = allStatuses.findIndex(s => s.key === currentStatus);
    
    return allStatuses.map((status, index) => ({
      ...status,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }));
  };

  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-12">
        <Package className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="font-serif text-4xl font-bold mb-2">Track Your Order</h1>
        <p className="text-lg text-muted-foreground">
          Enter your order number to check the status of your order
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Order Search</CardTitle>
          <CardDescription>
            You can find your order number in the confirmation email or on your order confirmation page
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Enter order number (e.g., ORD-20240101-001)"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Order Not Found */}
      {searched && !order && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No order found with that order number
            </p>
            <p className="text-sm text-muted-foreground">
              Please check your order number and try again, or contact customer support if you need assistance
            </p>
          </CardContent>
        </Card>
      )}

      {/* Order Details */}
      {order && (
        <div className="space-y-6">
          {/* Order Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Order #{order.orderNumber}</CardTitle>
                  <CardDescription>
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge className={getStatusColor(order.status)}>
                  {order.status.replace(/_/g, ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* Status Timeline */}
              <div className="space-y-4">
                {getStatusSteps(order.status).map((step, index) => (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          step.completed
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {step.completed ? '✓' : index + 1}
                      </div>
                      {index < getStatusSteps(order.status).length - 1 && (
                        <div
                          className={`w-0.5 h-12 ${
                            step.completed ? 'bg-primary' : 'bg-muted'
                          }`}
                        />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <p className={`font-medium ${step.active ? 'text-primary' : ''}`}>
                        {step.label}
                      </p>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                      {step.active && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Updated {new Date(order.updatedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{order.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{order.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-medium text-lg">{formatPrice(order.totalAmount)}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-1">Shipping Address</p>
                <p className="font-medium whitespace-pre-line">{order.shippingAddress}</p>
              </div>

              {order.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Order Notes</p>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Need Help */}
          <Card>
            <CardContent className="py-6">
              <p className="text-center text-muted-foreground">
                Need help with your order?{' '}
                <a href="mailto:info@maisondesilk.com" className="text-primary hover:underline">
                  Contact our support team
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
