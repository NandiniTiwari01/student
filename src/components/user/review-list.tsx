import type { Review } from '@/lib/types';
import { getReviewerById } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface ReviewListProps {
  reviews: Review[];
}

async function ReviewItem({ review }: { review: Review }) {
  const reviewer = await getReviewerById(review.reviewerId);
  const reviewerAvatar = PlaceHolderImages.find(img => img.imageUrl === reviewer?.avatar);

  return (
    <div className="flex gap-4">
      <Avatar>
        {reviewerAvatar && <AvatarImage src={reviewerAvatar.imageUrl} alt={reviewer?.name} data-ai-hint={reviewerAvatar.imageHint}/>}
        <AvatarFallback>{reviewer?.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex justify-between items-center">
          <p className="font-semibold">{reviewer?.name}</p>
          <div className="flex items-center text-primary">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'fill-muted stroke-muted-foreground'}`} />
            ))}
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
      </div>
    </div>
  );
}


export default function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return <p className="text-muted-foreground">This seller has no reviews yet.</p>;
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <ReviewItem key={review.id} review={review} />
      ))}
    </div>
  );
}
