
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import FeaturedProducts from '@/components/products/featured-products';

export default function HomePage() {
  return (
    <PageTransitionWrapper>
      <section className="container grid items-center gap-6 pb-8 pt-6 md:py-20">
        <div className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl font-headline">
            The Ultimate Campus Marketplace
          </h1>
          <p className="max-w-[700px] text-lg text-muted-foreground sm:text-xl">
            Buy and sell used goods with fellow students. Find great deals on textbooks, electronics, furniture, and more.
          </p>
        </div>
        <div className="flex justify-center gap-4">
          <Button asChild size="lg" className="animate-pulse-glow">
            <Link href="/products">Browse All Products</Link>
          </Button>
        </div>
      </section>

      <section id="featured-products" className="container py-8 md:py-12 lg:py-16">
        <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
          <h2 className="font-extrabold text-3xl leading-[1.1] sm:text-3xl md:text-4xl font-headline">
            Freshly Listed
          </h2>
          <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
            Check out the latest items listed by students on campus.
          </p>
        </div>
        <FeaturedProducts />
      </section>
    </PageTransitionWrapper>
  );
}
