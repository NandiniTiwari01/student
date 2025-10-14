
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import FeaturedProducts from '@/components/products/featured-products';
import { ShoppingBag, Zap, Shield, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';

const FeatureCard = ({ icon, title, description, animationDelay, animationDuration }: { icon: React.ReactNode, title: string, description: string, animationDelay?: string, animationDuration?: string }) => {
    return (
        <Card 
            className="h-full bg-card/50 p-6 flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-2 animate-border-glow"
            style={{ animationDelay, animationDuration }}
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
        className="w-full flex items-center justify-center py-16 md:py-24"
      >
        <div className="container px-4">
            <div 
                className="mx-auto max-w-3xl flex flex-col items-center gap-6 text-center animate-fade-in-up"
            >
                <div className="p-3 rounded-full bg-primary/10">
                    <ShoppingBag className="h-10 w-10 text-primary" />
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/80 to-primary">
                    Welcome to Student Bazar
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
                    Your campus marketplace for buying and selling everything students need.
                </p>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-4 w-full sm:w-auto">
                    <Button asChild size="lg" className="w-full sm:w-auto animate-pulse-glow">
                        <Link href="/products">Browse Products</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                        <Link href="/dashboard/add-product">Start Selling</Link>
                    </Button>
                </div>
            </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section id="features" className="container py-16 md:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center space-y-4 text-center mb-12 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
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
                animationDelay="200ms"
                animationDuration="3s"
           />
            <FeatureCard 
                icon={<Shield size={40} />}
                title="Safe & Secure"
                description="Trade with fellow students from your campus in a trusted environment."
                animationDelay="300ms"
                animationDuration="4s"
           />
           <FeatureCard 
                icon={<Users size={40} />}
                title="Campus Community"
                description="Built for students, by students. Support your campus community."
                animationDelay="400ms"
                animationDuration="5s"
           />
        </div>
      </section>

      {/* Featured Products Section */}
      <section id="featured-products" className="container py-16 md:py-24 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-headline font-bold sm:text-4xl">
            Featured Products
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Check out the latest items listed by students on campus.
          </p>
        </div>
        <FeaturedProducts />
         <div className="mt-12 text-center">
            <Button asChild variant="outline" size="lg">
                <Link href="/products">View All Products</Link>
            </Button>
        </div>
      </section>

      {/* About Us CTA Section */}
      <section id="about-us-cta" className="container py-16 md:py-24">
        <div className="mx-auto max-w-4xl animate-fade-in-up" style={{ animationDelay: '600ms' }}>
            <Card className="p-8 md:p-12 text-center bg-card/80 animate-border-glow">
                <h2 className="font-extrabold text-3xl md:text-4xl font-headline mb-4">
                    Get to Know Us
                </h2>
                <p className="max-w-xl mx-auto text-muted-foreground mb-8 sm:text-lg">
                    Meet the team behind Student Bazar and learn about our mission to make student life easier.
                </p>
                <Button asChild size="lg">
                    <Link href="/about">About Us</Link>
                </Button>
            </Card>
        </div>
      </section>
    </PageTransitionWrapper>
  );
}
