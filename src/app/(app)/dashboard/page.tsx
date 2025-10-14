import { getProducts } from "@/lib/data";
import { PageTransitionWrapper } from "@/components/page-transition-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import SellerDashboardClient from "@/components/dashboard/seller-dashboard-client";

// This is a mock. In a real app, you'd get the current user's ID from the session.
const MOCK_USER_ID = 'user1';

export default async function DashboardPage() {
  const userProducts = await getProducts({ sellerId: MOCK_USER_ID });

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
      <SellerDashboardClient products={userProducts} />
    </PageTransitionWrapper>
  );
}
