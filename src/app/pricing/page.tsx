import Link from 'next/link';
import { Nav } from '@/components/Nav';

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold">Simple, transparent pricing</h1>
          <p className="mt-2 text-nxt-mute">Start free. Upgrade when your traffic grows.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="nxt-card p-8">
            <h2 className="text-xl font-bold">Free</h2>
            <div className="mt-2 text-3xl font-extrabold">$0</div>
            <ul className="mt-6 space-y-3 text-sm text-nxt-mute">
              <li>Math, logic and sliding puzzle CAPTCHA</li>
              <li>Fingerprint & face gate on platform login</li>
              <li>Up to 3 projects</li>
              <li>Basic usage visibility</li>
              <li>Community-style support via email</li>
            </ul>
            <Link href="/register" className="nxt-btn-outline mt-8 inline-flex w-full">Start free</Link>
          </div>
          <div className="nxt-card border-blue-200 p-8 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wide text-nxt-blue">Recommended</div>
            <h2 className="mt-1 text-xl font-bold">Premium</h2>
            <div className="mt-2 text-3xl font-extrabold">Custom</div>
            <ul className="mt-6 space-y-3 text-sm text-nxt-mute">
              <li>Everything in Free</li>
              <li>Higher project and request limits</li>
              <li>Priority support</li>
              <li>Advanced challenge options</li>
              <li>Redeem codes & plan management</li>
            </ul>
            <a href="mailto:emmytech633@gmail.com?subject=NXT%20CAPTCHA%20Premium" className="nxt-btn-primary mt-8 inline-flex w-full">Contact support</a>
          </div>
        </div>
      </div>
    </div>
  );
}
