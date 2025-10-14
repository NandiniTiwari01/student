import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import FeaturedProducts from '@/components/products/featured-products';
import { ShoppingBag, Zap, Shield, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const FeatureCard = ({ icon, title, description, animationDelay }: { icon: React.ReactNode, title: string, description: string, animationDelay?: string }) => {
    return (
        <Card 
            className="h-full bg-card/50 p-6 flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-2 animate-border-glow"
            style={{ animationDelay }}
        >
            <div className="mb-4 text-primary">{icon}</div>
            <h3 className="text-xl font-bold font-headline mb-2">{title}</h3>
            <p className="text-muted-foreground">{description}</p>
        </Card>
    )
}

export default function HomePage() {
  return (
    <PageTransitionWrapper>
      {/* Hero Section */}
      <section 
        className="w-full min-h-[60vh] flex items-center justify-center py-20 md:py-32"
      >
        <div className="container px-4">
            <div 
                className="mx-auto max-w-3xl flex flex-col items-center gap-6 text-center animate-fade-in-up"
            >
                <div className="p-3 rounded-full bg-primary/10">
                    <ShoppingBag className="h-10 w-10 text-primary" />
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-headline">
                    Welcome to Student Bazar
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
                    Your campus marketplace for buying and selling everything students need.
                </p>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-4 w-full sm:w-auto">
                    <Button asChild size="lg" className="w-full sm:w-auto">
                        <Link href="/products">Browse Products</Link>
                    </Button>
                    <Link href="/dashboard/add-product" className="text-sm font-medium text-primary hover:underline">
                        start selling
                    </Link>
                </div>
            </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section id="features" className="container py-16 md:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center space-y-4 text-center mb-12">
            <h2 className="font-extrabold text-3xl sm:text-4xl md:text-5xl font-headline">
                Why Choose Student Bazar?
            </h2>
            <p className="max-w-2xl leading-normal text-muted-foreground sm:text-lg sm:leading-7">
                The easiest way for students to buy and sell on campus.
            </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <FeatureCard 
                icon={<Zap size={40} />}
                title="Fast & Easy"
                description="List your products in minutes and connect with buyers instantly through WhatsApp."
                animationDelay="100ms"
           />
            <FeatureCard 
                icon={<Shield size={40} />}
                title="Safe & Secure"
                description="Trade with fellow students from your campus in a trusted environment."
                animationDelay="200ms"
           />
           <FeatureCard 
                icon={<Users size={40} />}
                title="Campus Community"
                description="Built for students, by students. Support your campus community."
                animationDelay="300ms"
           />
        </div>
      </section>

      {/* Featured Products Section */}
      <section id="featured-products" className="container py-16 md:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center space-y-4 text-center mb-12">
          <h2 className="font-extrabold text-3xl sm:text-4xl md:text-5xl font-headline">
            Featured Products
          </h2>
          <p className="max-w-2xl leading-normal text-muted-foreground sm:text-lg sm:leading-7">
            Check out the latest items listed by students on campus.
          </p>
        </div>
        <FeaturedProducts />
         <div className="flex justify-center mt-12">
            <Button asChild variant="outline">
                <Link href="/products">View All Products</Link>
            </Button>
        </div>
      </section>

      {/* About Us CTA Section */}
      <section id="about-us-cta" className="container py-16 md:py-24">
        <div className="mx-auto max-w-4xl animate-fade-in-up">
            <Card className="p-8 md:p-12 text-center bg-card/80 animate-border-glow">
                <h2 className="font-extrabold text-3xl md:text-4xl font-headline mb-4">
                    Get to Know Us
                </h2>
                <p className="max-w-xl mx-auto text-muted-foreground mb-8 sm:text-lg">
                    Meet the team behind Student Bazar and learn about our mission to make student life easier.
                </p>
                <Button asChild size="lg">
                    <Link href="#">About Us</Link>
                </Button>
            </Card>
        </div>
      </section>
    </PageTransitionWrapper>
  );
}
