import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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
      </CardContent>
    </Card>
  );
}
