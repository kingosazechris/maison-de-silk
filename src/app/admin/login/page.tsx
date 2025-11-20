"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowRight } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (isPending) return;

      // If not logged in, redirect to regular login
      if (!session?.user) {
        setIsChecking(false);
        return;
      }

      // If logged in, check if they're admin
      try {
        const token = localStorage.getItem('bearer_token');
        if (!token) {
          setIsChecking(false);
          return;
        }

        const response = await fetch('/api/admin/check-role', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.isAdmin) {
            // Already admin, go to dashboard
            router.push('/admin');
          } else {
            // Not admin, check if they can become first admin
            setIsChecking(false);
          }
        } else {
          setIsChecking(false);
        }
      } catch (error) {
        console.error('Admin check error:', error);
        setIsChecking(false);
      }
    };

    checkAdminStatus();
  }, [session, isPending, router]);

  if (isChecking || isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // User is logged in but not admin
  if (session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/40">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">First-Time Admin Setup</CardTitle>
            <CardDescription>
              You're logged in as {session.user.email}. Set up your admin access to manage your store.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
              <p className="font-medium">What happens next:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Your account will be promoted to admin</li>
                <li>You'll get access to the admin dashboard</li>
                <li>You can manage products, orders, and settings</li>
                <li>Only the first user can become admin (secure!)</li>
              </ul>
            </div>

            <Button 
              className="w-full" 
              size="lg"
              onClick={() => router.push('/admin/setup')}
            >
              Set Up Admin Access
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => router.push('/')}
            >
              Back to Store
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User is not logged in
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Admin Access Required</CardTitle>
          <CardDescription>
            Please sign in to your account to access the admin panel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button asChild className="w-full" size="lg">
            <Link href="/login?redirect=/admin/login">
              Sign In to Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register?redirect=/admin/login" className="text-primary hover:underline">
              Register here
            </Link>
          </div>

          <div className="pt-4 border-t">
            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => router.push('/')}
            >
              Back to Store
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}