import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { MetalLogo } from '@/components/MetalLogo';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex justify-center"><MetalLogo size={72} /></div>
          <div className="mb-3 inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-300">
            Founder & Owner: LORD SATANUS
          </div>
          <h1 className="font-display text-4xl font-extrabold md:text-6xl">
            NEXUS <span className="text-nexus-red">CAPTCHA</span>
          </h1>
          <p className="mt-4 text-lg text-slate-300">Advanced Human Verification & Unified Security Protection</p>
          <p className="mt-2 text-sm text-nexus-mute">One API. One Integration. Multiple Layers of Protection.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="nx-btn-primary px-6 py-3">Get Started</Link>
            <Link href="/docs" className="nx-btn-blue px-6 py-3">View Documentation</Link>
            <Link href="/pricing" className="nx-btn-ghost px-6 py-3">Pricing</Link>
          </div>
        </div>
        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            ['Human Verification', 'Face scan, fingerprint progress, math and sliding puzzle challenges.'],
            ['Anti-Bot Protection', 'Server-side tokens, expiry, one-time use, project keys.'],
            ['Unified Projects', 'Website and Telegram bot projects under one dashboard.'],
          ].map(([t, d]) => (
            <div key={t} className="nx-card p-5">
              <div className="mb-3 h-1 w-12 rounded bg-gradient-to-r from-nexus-red to-nexus-blue" />
              <h3 className="font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-nexus-mute">{d}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
