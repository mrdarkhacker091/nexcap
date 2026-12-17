import Link from 'next/link';
import { MetalLogo } from './MetalLogo';

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-nexus-border/80 bg-nexus-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <MetalLogo size={42} />
          <div>
            <div className="font-display text-sm font-bold tracking-wider">NEXUS CAPTCHA</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-nexus-mute">Unified Security</div>
          </div>
        </Link>
        <nav className="hidden gap-6 text-sm text-slate-300 md:flex">
          <Link href="/pricing">Pricing</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="flex gap-2">
          <Link href="/login" className="nx-btn-ghost">Login</Link>
          <Link href="/register" className="nx-btn-primary">Get Started</Link>
        </div>
      </div>
    </header>
  );
}
