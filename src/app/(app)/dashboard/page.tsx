'use client';

import { useState, useEffect, useTransition } from 'react';
import { getProducts } from "@/lib/data";
import type { Product } from '@/lib/types';
import { PageTransitionWrapper } from "@/components/page-transition-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle, Loader2 } from "lucide-react";
import SellerDashboardClient from "@/components/dashboard/seller-dashboard-client";
import { useAuth } from '@/context/auth-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const [userProducts, setUserProducts] = useState<Product[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user?.id) {
      startTransition(async () => {
        const products = await getProducts({ sellerId: user.id });
        setUserProducts(products);
      });
    }
  }, [user]);

  return (
    <PageTransitionWrapper className="container py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold font-headline">My Dashboard</h1>
            <p className="text-muted-foreground">Manage your product listings.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/add-product">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>
      
      {isPending ? (
        <div className="rounded-lg border mt-4 p-4">
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        </div>
      ) : (
        <SellerDashboardClient products={userProducts} />
      )}

    </PageTransitionWrapper>
  );
}
