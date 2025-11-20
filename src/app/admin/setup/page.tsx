
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

export default function AdminSetupPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isPromoting, setIsPromoting] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    // Redirect if not logged in
    if (!isPending && !session?.user) {
      router.push('/admin/login');
    }
  }, [session, isPending, router]);

  const promoteToAdmin = async () => {
    setIsPromoting(true);
    try {
      const token = localStorage.getItem('bearer_token');
      if (!token) {
        toast.error('Authentication required. Please log in again.');
        router.push('/login?redirect=/admin/setup');
        return;
      }

      const response = await fetch('/api/admin/promote-first-user', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === 'ADMIN_EXISTS') {
          toast.error('An admin already exists. Please contact the existing admin for access.');
          router.push('/');
        } else {
          toast.error(data.error || 'Failed to set up admin access');
        }
        return;
      }

      // Success!
      setSetupComplete(true);
      toast.success('Admin access granted! Redirecting to dashboard...');
      
      // Redirect after a short delay
      setTimeout(() => {
        router.push('/admin');
      }, 2000);

    } catch (error) {
      console.error('Promotion error:', error);
      toast.error('Failed to set up admin access. Please try again.');
    } finally {
      setIsPromoting(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  if (setupComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/40">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <CardTitle className="text-2xl">Admin Setup Complete!</CardTitle>
            <CardDescription>
              You now have full admin access to your store
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-lg text-sm text-center">
              Redirecting to admin dashboard...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Become Store Admin</CardTitle>
          <CardDescription>
            You're about to get admin access to manage Maison de Silk
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* User Info */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="text-sm font-medium">Account Details</p>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p><strong>Email:</strong> {session.user.email}</p>
              <p><strong>Name:</strong> {session.user.name}</p>
            </div>
          </div>

          {/* What You'll Get */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Admin Privileges Include:</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Manage all products (add, edit, delete)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>View and process customer orders</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Verify payment receipts</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Update store settings and bank details</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Access admin dashboard and analytics</span>
              </li>
            </ul>
          </div>

          {/* Warning */}
          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-900 dark:text-amber-100">First Admin Only</p>
              <p className="text-amber-800 dark:text-amber-200 mt-1">
                Only the first user can become admin through this process. This keeps your store secure.
              </p>
            </div>
          </div>

          {/* Action Button */}
          <Button 
            className="w-full" 
            size="lg"
            onClick={promoteToAdmin}
            disabled={isPromoting}
          >
            {isPromoting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Setting Up Admin Access...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Grant Admin Access
              </>
            )}
          </Button>

          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => router.push('/')}
            disabled={isPromoting}
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
