'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IconHome, IconFolder, IconUser, IconChat, IconCard } from './Icons';

const items = [
  { href: '/dashboard', label: 'Home', icon: IconHome, key: 'home' },
  { href: '/dashboard?tab=projects', label: 'Projects', icon: IconFolder, key: 'projects' },
  { href: '/dashboard?tab=profile', label: 'Profile', icon: IconUser, key: 'profile' },
  { href: '/dashboard?tab=chat', label: 'Chat', icon: IconChat, key: 'chat' },
  { href: '/dashboard?tab=payment', label: 'Payment', icon: IconCard, key: 'payment' },
];

export function BottomNav() {
  const [badge, setBadge] = useState(0);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const me = await fetch('/api/auth/me');
        if (!me.ok) return;
        const u = (await me.json()).user;
        if (!alive || !u) return;
        setBadge((u.unreadAdmin || 0) + (u.unreadAi || 0));
      } catch {}
    }
    load();
    const t = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-nxt-line bg-white/95 backdrop-blur dark:bg-gray-900/95 md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <Link key={it.label} href={it.href} className="relative flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold text-mute">
              <span className="relative">
                <Icon className="h-5 w-5" />
                {it.key === 'chat' && badge > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
