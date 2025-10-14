import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '../ui/button';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Check if imageId is a full URL. If not, find it in placeholders.
  const isUrl = product.imageId.startsWith('http');
  const image = isUrl ? null : PlaceHolderImages.find(img => img.id === product.imageId);
  const imageUrl = isUrl ? product.imageId : image?.imageUrl;

  return (
    <Card className="h-full overflow-hidden transition-all duration-300 hover:-translate-y-2 group hover:shadow-lg hover:shadow-primary/20 bg-card/50">
      <CardHeader className="p-0">
        <Link href={`/products/${product.id}`} className="block">
          <div className="relative h-48 w-full">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                data-ai-hint={image?.imageHint || 'product image'}
              />
            ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                    No Image
                </div>
            )}
            {product.isSold && (
              <Badge variant="destructive" className="absolute top-2 right-2">SOLD</Badge>
            )}
          </div>
        </Link>
      </CardHeader>
      <CardContent className="p-4 flex flex-col">
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <h3 className="font-semibold text-lg truncate flex-grow group-hover:text-primary mt-1">
            <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="flex justify-between items-center mt-4">
          <p className="text-lg font-bold text-primary">₹{product.price.toFixed(2)}</p>
            <Button asChild size="sm">
                <Link href={`/products/${product.id}`}>
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Buy Now
                </Link>
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
