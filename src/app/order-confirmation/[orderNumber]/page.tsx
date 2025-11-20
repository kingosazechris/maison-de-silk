"use client"

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderNumber = params.orderNumber as string;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders?orderNumber=${orderNumber}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data.order);
        }
      } catch (error) {
        console.error('Failed to fetch order:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [orderNumber]);

  const handleReceiptUpload = async () => {
    if (!receiptFile || !order) return;

    setUploading(true);

    try {
      // In a real implementation, you would upload to S3 first
      // For now, we'll use a placeholder URL
      const receiptUrl = `https://example.com/receipts/${Date.now()}-${receiptFile.name}`;

      const res = await fetch('/api/orders/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          receiptUrl,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to upload receipt');
      }

      toast.success('Receipt uploaded successfully! We will verify your payment soon.');
      setReceiptFile(null);
      
      // Refresh order data
      const orderRes = await fetch(`/api/orders?orderNumber=${orderNumber}`);
      if (orderRes.ok) {
        const data = await orderRes.json();
        setOrder(data.order);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload receipt');
    } finally {
      setUploading(false);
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

  if (loading) {
    return (
      <div className="container py-16 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-16 text-center">
        <h1 className="font-serif text-3xl font-bold mb-4">Order Not Found</h1>
        <p className="text-muted-foreground mb-6">
          We couldn't find an order with that number
        </p>
        <Button asChild>
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-4xl">
      <div className="text-center mb-12">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-500 mb-4" />
        <h1 className="font-serif text-4xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-lg text-muted-foreground">
          Thank you for your order. Your order number is{' '}
          <strong className="text-foreground">{order.orderNumber}</strong>
        </p>
      </div>

      {/* Order Status */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Order Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Badge className={getStatusColor(order.status)}>
              {order.status.replace(/_/g, ' ')}
            </Badge>
            {order.status === 'PENDING' && (
              <p className="text-sm text-muted-foreground">
                Please upload your payment receipt below to proceed with your order
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bank Transfer Details */}
      {(order.status === 'PENDING' || order.status === 'PAYMENT_SUBMITTED') && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Payment Instructions</CardTitle>
            <CardDescription>
              Please transfer the amount below to our bank account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <p className="font-medium">Bank Details:</p>
              <div className="text-sm space-y-1">
                <p><strong>Bank Name:</strong> Maison de Silk Bank</p>
                <p><strong>Account Name:</strong> Maison de Silk Ltd</p>
                <p><strong>Account Number:</strong> 1234567890</p>
                <p><strong>Routing Number:</strong> 987654321</p>
                <p><strong>SWIFT:</strong> MDSB1234</p>
                <p className="text-lg font-bold mt-2">
                  <strong>Amount to Transfer:</strong> {formatPrice(order.totalAmount)}
                </p>
              </div>
            </div>

            {order.status === 'PENDING' && (
              <div className="space-y-4">
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="receipt">Upload Payment Receipt</Label>
                  <Input
                    id="receipt"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Accepted formats: JPG, PNG, PDF (Max 5MB)
                  </p>
                </div>
                <Button
                  onClick={handleReceiptUpload}
                  disabled={!receiptFile || uploading}
                  className="w-full"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Receipt
                    </>
                  )}
                </Button>
              </div>
            )}

            {order.status === 'PAYMENT_SUBMITTED' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  ✓ Receipt uploaded! We're verifying your payment and will process your order within 24 hours.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Order Details */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Customer Name</p>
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
              <p className="text-sm text-muted-foreground">Order Date</p>
              <p className="font-medium">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-muted-foreground mb-1">Shipping Address</p>
            <p className="font-medium whitespace-pre-line">{order.shippingAddress}</p>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild className="flex-1">
          <Link href="/">Continue Shopping</Link>
        </Button>
        <Button variant="outline" asChild className="flex-1">
          <Link href="/track-order">Track Order</Link>
        </Button>
      </div>
    </div>
  );
}
