import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '../ui/button';
import { MessageSquare } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Check if imageId is a full URL. If not, find it in placeholders.
  const isUrl = product.imageId.startsWith('http');
  const image = isUrl ? null : PlaceHolderImages.find(img => img.id === product.imageId);
  const imageUrl = isUrl ? product.imageId : image?.imageUrl;

  return (
    <Card className="h-full overflow-hidden transition-all duration-300 group bg-card/50">
      <CardContent className="p-0">
        <Link href={`/products/${product.id}`} className="block">
          <div className="relative h-48 w-full">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className="object-contain"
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
        <div className="p-4 space-y-2">
            <h3 className="font-semibold text-lg truncate flex-grow group-hover:text-primary">
                <Link href={`/products/${product.id}`}>{product.name}</Link>
            </h3>
            <p className="text-sm text-muted-foreground">{product.category}</p>
            <div className="flex justify-between items-center pt-2">
            <p className="text-xl font-bold text-foreground">₹{product.price.toFixed(0)}</p>
                <Button asChild size="default" variant={product.isSold ? 'secondary' : 'default'} disabled={product.isSold}>
                    <Link href={`/products/${product.id}`}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Buy Now
                    </Link>
                </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
