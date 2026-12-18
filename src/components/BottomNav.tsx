'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconHome, IconFolder, IconUser, IconChat, IconCard } from './Icons';

const items = [
  { href: '/dashboard', label: 'Home', icon: IconHome },
  { href: '/dashboard?tab=projects', label: 'Projects', icon: IconFolder },
  { href: '/dashboard?tab=profile', label: 'Profile', icon: IconUser },
  { href: '/dashboard?tab=chat', label: 'Chat', icon: IconChat },
  { href: '/dashboard?tab=payment', label: 'Payment', icon: IconCard },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-nxt-line bg-white/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {items.map((it) => {
          const active = path.startsWith('/dashboard') && (typeof window === 'undefined' ? it.href === '/dashboard' : true);
          const Icon = it.icon;
          return (
            <Link key={it.label} href={it.href} className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold text-nxt-mute">
              <Icon className={`h-5 w-5 ${active ? 'text-nxt-blue' : ''}`} />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
