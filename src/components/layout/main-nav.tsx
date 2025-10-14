
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';

export default function MainNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const routes = [
    { href: '/products', label: 'All Products' },
    { href: '/about', label: 'About Us' },
    ...(user ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
    ...(user?.isAdmin ? [{ href: '/admin/dashboard', label: 'Admin' }] : []),
  ];

  return (
    <nav className="hidden items-center space-x-4 md:flex lg:space-x-6">
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            'text-sm font-medium transition-colors hover:text-primary',
            pathname.startsWith(route.href)
              ? 'text-primary'
              : 'text-foreground/60'
          )}
        >
          {route.label}
        </Link>
      ))}
    </nav>
  );
}
