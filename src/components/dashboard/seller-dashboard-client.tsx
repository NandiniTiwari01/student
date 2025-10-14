
'use client';

import type { Product } from "@/lib/types";
import { SellerProductCard } from "./seller-product-card";

type SellerDashboardClientProps = {
  products: Product[];
  onProductDelete: (productId: string) => void;
  onStatusChange: (productId: string, isSold: boolean) => void;
};

export default function SellerDashboardClient({ products, onProductDelete, onStatusChange }: SellerDashboardClientProps) {
  
  if (products.length === 0) {
    return (
        <div className="text-center py-16 border-dashed border-2 rounded-lg mt-8">
            <h2 className="text-xl font-semibold">No products yet!</h2>
            <p className="text-muted-foreground mt-2">Click "Add New Product" to start selling.</p>
        </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
            <SellerProductCard 
                key={product.id} 
                product={product}
                onProductDelete={onProductDelete}
                onStatusChange={onStatusChange}
            />
        ))}
    </div>
  );
}
