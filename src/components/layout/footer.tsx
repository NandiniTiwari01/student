
'use client';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { addCommunityRating, getCommunityRating } from '@/lib/data';
import { useAuth } from '@/context/auth-context';

function SiteRating() {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
        const rated = localStorage.getItem(`rated_${user.id}`);
        if(rated) {
            setHasRated(true);
            setRating(parseInt(rated, 10));
        }
    }
  }, [user]);

  const handleRating = async (newRating: number) => {
    if (!user) {
        toast({ title: "Please login to rate", variant: "destructive"});
        return;
    }
    if (hasRated || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addCommunityRating(newRating, user.id);
      setRating(newRating);
      setHasRated(true);
      localStorage.setItem(`rated_${user.id}`, newRating.toString());
      toast({ title: `You rated ${newRating} stars. Thanks!` });
    } catch (error: any) {
      toast({ title: "Error submitting rating", description: error.message, variant: "destructive"});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-muted-foreground">
        <p className="font-medium">Rate our website</p>
        <div 
            className="flex items-center gap-1"
            onMouseLeave={() => setHoverRating(0)}
        >
            {[...Array(5)].map((_, index) => {
            const ratingValue = index + 1;
            return (
                <Star
                    key={ratingValue}
                    className={cn(
                        'h-5 w-5 cursor-pointer transition-all',
                        hasRated ? 'text-primary/50 fill-primary/50' : 'hover:text-primary hover:fill-primary',
                        ratingValue <= (hoverRating || rating)
                        ? 'text-primary fill-primary'
                        : 'text-muted-foreground/50'
                    )}
                    onClick={() => handleRating(ratingValue)}
                    onMouseEnter={() => !hasRated && setHoverRating(ratingValue)}
                />
            );
            })}
        </div>
    </div>
  );
}


export default function Footer() {
  return (
    <footer className="border-t border-border/40 mt-16">
      <div className="container flex flex-col items-center justify-between gap-6 py-8 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            © {new Date().getFullYear()} Student Bazar. All Rights Reserved.
          </p>
        </div>
        <SiteRating />
      </div>
    </footer>
  );
}
