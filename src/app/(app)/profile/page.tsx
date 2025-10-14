import { getUserById } from '@/lib/data';
import { notFound } from 'next/navigation';
import { PageTransitionWrapper } from '@/components/page-transition-wrapper';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ProfileForm from '@/components/user/profile-form';

// Mock current user
const MOCK_USER_ID = 'user1';

export default async function ProfilePage() {
  const user = await getUserById(MOCK_USER_ID);

  if (!user) {
    notFound();
  }

  return (
    <PageTransitionWrapper className="container py-10">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold font-headline">My Profile</CardTitle>
            <CardDescription>Update your personal information and preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>
      </div>
    </PageTransitionWrapper>
  );
}
