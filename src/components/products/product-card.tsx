import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Check if imageId is a full URL. If not, find it in placeholders.
  const isUrl = product.imageId.startsWith('http');
  const image = isUrl ? null : PlaceHolderImages.find(img => img.id === product.imageId);
  const imageUrl = isUrl ? product.imageId : image?.imageUrl;

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <Card className="h-full overflow-hidden transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-lg group-hover:shadow-primary/20">
        <CardHeader className="p-0">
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
        </CardHeader>
        <CardContent className="p-4 flex flex-col h-[calc(100%-12rem)]">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="secondary">{product.category}</Badge>
            <p className="text-lg font-bold text-primary">${product.price.toFixed(2)}</p>
          </div>
          <h3 className="font-semibold text-lg truncate flex-grow">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
