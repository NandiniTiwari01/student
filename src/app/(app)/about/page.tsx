
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import CommunityRating from './community-rating';

const mentor = {
  name: 'Damini Tonde',
  initials: 'DT',
  role: 'Mentor',
};

const team = [
  { name: 'Atharva Atkar', initials: 'AA', role: 'Member' },
  { name: 'Nandini Tiwari', initials: 'NT', role: 'Member' },
  { name: 'Madhuri Damre', initials: 'MD', role: 'Member' },
  { name: 'Kasturi Gumgaokar', initials: 'KG', role: 'Member' },
];

const TeamMemberCard = ({ name, initials, role, isMentor = false }: { name: string, initials: string, role: string, isMentor?: boolean }) => (
  <Card className="bg-card/80 p-6 flex flex-col items-center text-center animate-border-glow hover:-translate-y-1 transition-transform duration-300">
    <Avatar className="h-20 w-20 mb-4 border-2 border-primary/50">
      <AvatarFallback className="text-2xl bg-transparent">{initials}</AvatarFallback>
    </Avatar>
    <h3 className="font-bold text-lg">{name}</h3>
    <p className="text-muted-foreground text-sm">{role}</p>
  </Card>
);

export default function AboutPage() {
  return (
    <PageTransitionWrapper className="container py-16 md:py-24">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/80 to-primary">
          About Student Bazar
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Making campus buying & selling simple, fast, and secure.
        </p>
      </div>

      <div className="max-w-md mx-auto my-12 animate-fade-in-up" style={{ animationDelay: '200ms'}}>
        <CommunityRating />
      </div>

      <div className="my-16 md:my-24 text-center animate-fade-in-up" style={{ animationDelay: '400ms'}}>
        <h2 className="text-3xl font-bold font-headline mb-8">Our Guiding Force</h2>
        <div className="max-w-sm mx-auto">
            <Card className="bg-card/80 p-4 animate-border-glow flex items-center gap-4 hover:-translate-y-1 transition-transform duration-300">
                <Avatar className="h-16 w-16 border-2 border-primary/50">
                    <AvatarFallback className="text-xl bg-transparent">{mentor.initials}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                    <h3 className="font-bold text-xl">{mentor.name}</h3>
                    <p className="text-muted-foreground">{mentor.role}</p>
                </div>
            </Card>
        </div>
      </div>

      <div className="my-12 md:my-24 animate-fade-in-up" style={{ animationDelay: '600ms'}}>
        <h2 className="text-3xl font-bold font-headline text-center mb-8">Meet the Team</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {team.map((member, index) => (
            <div key={member.name} className="animate-fade-in-up" style={{ animationDelay: `${700 + index * 100}ms`}}>
                <TeamMemberCard {...member} />
            </div>
          ))}
        </div>
      </div>
    </PageTransitionWrapper>
  );
}
