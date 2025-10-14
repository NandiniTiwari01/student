import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Star } from 'lucide-react';

interface SellerPublicProfileProps {
  seller: User;
}

export default function SellerPublicProfile({ seller }: SellerPublicProfileProps) {
  const sellerAvatar = PlaceHolderImages.find(img => img.id === seller.avatar);

  return (
    <Card className="sticky top-24">
      <CardContent className="pt-6 flex flex-col items-center text-center">
        <Avatar className="h-24 w-24 mb-4 border-4 border-primary/50">
          {sellerAvatar && <AvatarImage src={sellerAvatar.imageUrl} alt={seller.name} data-ai-hint={sellerAvatar.imageHint}/>}
          <AvatarFallback className="text-3xl">{seller.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <h1 className="text-2xl font-bold font-headline">{seller.name}</h1>
        <p className="text-muted-foreground">{seller.college}</p>
        <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center text-primary">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-5 w-5 ${i < Math.round(seller.avgRating) ? 'fill-current' : 'fill-muted stroke-muted-foreground'}`}/>
                ))}
            </div>
            <span className="text-muted-foreground font-semibold">{seller.avgRating.toFixed(1)}</span>
        </div>
         <p className="text-sm text-muted-foreground mt-1">({seller.reviews.length} reviews)</p>
      </CardContent>
    </Card>
  );
}
