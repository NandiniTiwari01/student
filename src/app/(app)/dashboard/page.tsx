
'use client';

import { useState, useEffect, useTransition } from 'react';
import { getProducts, updateProductStatus } from "@/lib/data";
import type { Product, User } from '@/lib/types';
import { PageTransitionWrapper } from "@/components/page-transition-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle, ShoppingCart, Package, PackageCheck, Loader2 } from "lucide-react";
import SellerDashboardClient from "@/components/dashboard/seller-dashboard-client";
import { useAuth } from '@/context/auth-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const StatCard = ({ icon, title, value, className, isLoading }: { icon: React.ReactNode, title: string, value: number, className?: string, isLoading: boolean }) => {
    if (isLoading) {
        return (
            <Card className="p-4 flex items-center justify-between">
                <div>
                    <Skeleton className="h-5 w-24 mb-2" />
                    <Skeleton className="h-8 w-10" />
                </div>
                <Skeleton className="h-12 w-12" />
            </Card>
        )
    }

    return (
        <Card className={`p-4 flex items-center justify-between ${className}`}>
            <div>
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted">{icon}</div>
        </Card>
    )
};


export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isPending, startTransition] = useTransition();

  const fetchProducts = () => {
    if (user?.id) {
      startTransition(async () => {
        const userProducts = await getProducts({ sellerId: user.id });
        setProducts(userProducts);
      });
    }
  }

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const handleProductDelete = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  }
  
  const handleStatusChange = async (productId: string, isSold: boolean) => {
    const originalProducts = [...products];
    const newStatus = isSold ? 'sold' : 'available';

    // Optimistic update
    setProducts(prev => prev.map(p => p.id === productId ? {...p, isSold} : p));
    
    try {
      await updateProductStatus(productId, newStatus);
      toast({
        title: "Status Updated",
        description: `Product marked as ${newStatus}.`,
      });
    } catch (error: any) {
        // Revert on error
        setProducts(originalProducts);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: error.message || "Could not update product status.",
        });
    }
  }

  const totalProducts = products.length;
  const activeListings = products.filter(p => !p.isSold).length;
  const productsSold = totalProducts - activeListings;

  return (
    <PageTransitionWrapper className="container py-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Seller Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name || 'Seller'}!</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/add-product">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Product
          </Link>
        </Button>
      </div>
      
        <div className="grid gap-4 md:grid-cols-3 mb-8">
            <StatCard 
                title="Total Products" 
                value={totalProducts} 
                icon={<ShoppingCart className="h-6 w-6 text-primary"/>}
                isLoading={isPending}
            />
            <StatCard 
                title="Active Listings" 
                value={activeListings} 
                icon={<Package className="h-6 w-6 text-green-500"/>}
                isLoading={isPending}
            />
            <StatCard 
                title="Products Sold" 
                value={productsSold} 
                icon={<PackageCheck className="h-6 w-6 text-amber-500"/>}
                isLoading={isPending}
            />
        </div>

        <div>
            <h2 className="text-2xl font-bold font-headline mb-4">Your Listings</h2>
            {isPending ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="aspect-video w-full" />
                            <div className="p-4 space-y-3">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="h-4 w-1/4 mb-4" />
                                <div className="flex gap-2 mt-4">
                                    <Skeleton className="h-10 flex-grow" />
                                    <Skeleton className="h-10 w-10" />
                                    <Skeleton className="h-10 w-10" />
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <SellerDashboardClient 
                    products={products}
                    onProductDelete={handleProductDelete}
                    onStatusChange={handleStatusChange}
                />
            )}
        </div>

    </PageTransitionWrapper>
  );
}
