import { getProductById, getUserById } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';
import { Star } from 'lucide-react';

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = await getProductById(params.id);

  if (!product) {
    notFound();
  }
  
  const seller = await getUserById(product.sellerId);

  // Check if imageId is a full URL. If not, find it in placeholders.
  const isUrl = product.imageId.startsWith('http');
  const image = isUrl ? null : PlaceHolderImages.find(img => img.id === product.imageId);
  const imageUrl = isUrl ? product.imageId : image?.imageUrl;

  const sellerAvatar = PlaceHolderImages.find(img => img.id === seller?.avatar);

  const whatsappMessage = `Hi, I'm interested in your product '${product.name}' on Student Bazar.`;
  // Add +91 country code for Indian numbers
  const whatsappUrl = `https://wa.me/91${seller?.phone}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <PageTransitionWrapper className="container py-10">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="relative aspect-square md:aspect-auto md:h-full w-full max-h-[500px] rounded-lg overflow-hidden border">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-contain"
              data-ai-hint={image?.imageHint || 'product image'}
            />
          ) : <div className="bg-muted w-full h-full"/>}
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <Badge variant="secondary">{product.category}</Badge>
            <h1 className="text-3xl md:text-4xl font-bold font-headline">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">₹{product.price.toFixed(2)}</p>
          </div>
          
          <p className="text-muted-foreground text-lg">{product.description}</p>
          
          {product.isSold ? (
            <Button size="lg" className="w-full" disabled>
              This item has been sold
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                Buy Now (via WhatsApp)
              </a>
            </Button>
          )}

          {seller && (
            <Card>
              <CardHeader>
                <CardTitle>About the Seller</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/sellers/${seller.id}`} className="flex items-center gap-4 group">
                  <Avatar>
                    {sellerAvatar && <AvatarImage src={sellerAvatar.imageUrl} alt={seller.name} data-ai-hint={sellerAvatar.imageHint}/>}
                    <AvatarFallback>{seller.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold group-hover:text-primary transition-colors">{seller.name}</p>
                    <p className="text-sm text-muted-foreground">{seller.college}</p>
                     <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="w-4 h-4 fill-primary text-primary" />
                        <span>{seller.avgRating.toFixed(1)} ({seller.reviews.length} reviews)</span>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageTransitionWrapper>
  );
}
