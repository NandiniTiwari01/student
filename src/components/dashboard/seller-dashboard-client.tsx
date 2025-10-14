'use client';

import type { Product } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Link from "next/link";

type SellerDashboardClientProps = {
  products: Product[];
};

export default function SellerDashboardClient({ products: initialProducts }: SellerDashboardClientProps) {
  const { toast } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const handleSoldToggle = (productId: string, isSold: boolean) => {
    // Mock action
    setProducts(products.map(p => p.id === productId ? {...p, isSold } : p));
    toast({
      title: "Product Updated",
      description: `Your product has been marked as ${isSold ? 'Sold' : 'Available'}.`,
    });
  };

  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setShowDeleteDialog(true);
  }

  const handleDeleteConfirm = () => {
    if (!productToDelete) return;
    // Mock action
    setProducts(products.filter(p => p.id !== productToDelete.id));
    toast({
      title: "Product Deleted",
      description: `${productToDelete.name} has been removed from your listings.`,
      variant: 'destructive'
    });
    setShowDeleteDialog(false);
    setProductToDelete(null);
  };

  if (products.length === 0) {
    return (
        <div className="text-center py-16 border-dashed border-2 rounded-lg">
            <h2 className="text-xl font-semibold">No products yet!</h2>
            <p className="text-muted-foreground mt-2">Click "Add Product" to start selling.</p>
        </div>
    )
  }

  return (
    <>
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[300px]">Product</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Price</TableHead>
            <TableHead className="w-[150px]">Mark as Sold</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>
                <Badge variant={product.isSold ? "destructive" : "secondary"}>
                  {product.isSold ? "Sold" : "Available"}
                </Badge>
              </TableCell>
              <TableCell>₹{product.price.toFixed(2)}</TableCell>
              <TableCell>
                 <div className="flex items-center space-x-2">
                    <Switch
                        id={`sold-switch-${product.id}`}
                        checked={product.isSold}
                        onCheckedChange={(checked) => handleSoldToggle(product.id, checked)}
                    />
                    <Label htmlFor={`sold-switch-${product.id}`} className="text-sm text-muted-foreground">{product.isSold ? "Sold" : "Available"}</Label>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/edit-product/${product.id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        <span>Edit</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDeleteClick(product)} className="text-destructive focus:text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your product
                    listing for "{productToDelete?.name}".
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setProductToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
