import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '../ui/button';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isUrl = product.imageId.startsWith('http');
  const image = isUrl ? null : PlaceHolderImages.find(img => img.id === product.imageId);
  const imageUrl = isUrl ? product.imageId : image?.imageUrl;

  return (
    <Card asChild className={cn(
        "h-full flex flex-col group transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20",
        product.isSold && "opacity-60"
    )}>
        <Link href={`/products/${product.id}`}>
            <div className="relative aspect-square w-full overflow-hidden">
                {imageUrl ? (
                <Image
                    src={imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    data-ai-hint={image?.imageHint || 'product image'}
                />
                ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                        No Image
                    </div>
                )}
            </div>
            <div className="p-3 flex-grow flex flex-col">
                <h3 className="font-semibold text-base truncate flex-grow group-hover:text-primary" title={product.name}>
                    {product.name}
                </h3>
                <p className="text-sm text-muted-foreground">{product.category}</p>
                <p className="text-lg font-bold mt-1">₹{product.price.toFixed(0)}</p>
            </div>
            <div className="p-3 mt-auto">
                <Button size="sm" variant="default" className="w-full" disabled={product.isSold}>
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Buy Now
                </Button>
            </div>
        </Link>
    </Card>
  );
}
