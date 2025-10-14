import { getProducts } from '@/lib/data';
import ProductCard from './product-card';

export default async function FeaturedProducts() {
  const allProducts = await getProducts();
  // Show the 4 most recent, unsold products
  const featuredProducts = allProducts
    .filter(p => !p.isSold)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  if (featuredProducts.length === 0) {
    return (
        <div className="text-center mt-8 text-muted-foreground">
            No featured products available at the moment.
        </div>
    )
  }

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {featuredProducts.map((product, index) => (
        <div 
          key={product.id} 
          className="animate-fade-in-up even:lg:mt-8" 
          style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
