import { getUserById, getProducts } from '@/lib/data';
import { notFound } from 'next/navigation';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import SellerPublicProfile from '@/components/user/seller-public-profile';
import ReviewList from '@/components/user/review-list';
import ReviewForm from '@/components/user/review-form';

export default async function SellerProfilePage({ params }: { params: { id: string } }) {
  const seller = await getUserById(params.id);
  
  if (!seller) {
    notFound();
  }
  
  const sellerProducts = (await getProducts({ sellerId: seller.id })).filter(p => !p.isSold);
  
  // Mock logged-in user to check if they can review
  const loggedInUserId = 'user2';

  return (
    <PageTransitionWrapper className="container py-10">
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <SellerPublicProfile seller={seller} />
        </div>
        <div className="lg:col-span-2 space-y-12">
            <div>
                <h2 className="text-2xl font-bold font-headline mb-4">Reviews</h2>
                {loggedInUserId !== seller.id && (
                  <div className="mb-8">
                    <ReviewForm sellerId={seller.id} />
                  </div>
                )}
                <ReviewList reviews={seller.reviews} />
            </div>
            <div>
                <h2 className="text-2xl font-bold font-headline mb-4">Items for Sale</h2>
                {/* This will be replaced by the product grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {sellerProducts.length > 0 ? (
                        sellerProducts.map(product => (
                            <div key={product.id}>{/* Placeholder for ProductCard */}</div>
                        ))
                    ) : (
                        <p className="text-muted-foreground col-span-full">This seller has no items for sale right now.</p>
                    )}
                </div>
            </div>
        </div>
      </div>
    </PageTransitionWrapper>
  );
}
