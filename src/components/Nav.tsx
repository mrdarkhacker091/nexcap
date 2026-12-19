import Link from 'next/link';
import { LogoMark } from './Icons';
import { ThemeToggle } from './ThemeToggle';

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-nxt-line/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark size={34} />
          <span className="text-sm font-extrabold tracking-wide text-nxt-text">NXT CAPTCHA</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-nxt-mute md:flex">
          <Link href="/" className="hover:text-nxt-blue">Home</Link>
          <Link href="/docs" className="hover:text-nxt-blue">Documentation</Link>
          <Link href="/pricing" className="hover:text-nxt-blue">Pricing</Link>
          <Link href="/contact" className="hover:text-nxt-blue">Support</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="nxt-btn-outline text-xs md:text-sm hidden sm:inline-flex">Login</Link>
          <Link href="/register" className="nxt-btn-primary text-xs md:text-sm">Get Started</Link>
        </div>
      </div>
    </header>
  );
}
