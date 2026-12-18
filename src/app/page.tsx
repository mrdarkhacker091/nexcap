import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { LogoMark, IconShield, IconSpark, IconCheck } from '@/components/Icons';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-12">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1 text-xs font-semibold text-nxt-blue shadow-card">
              <IconShield className="h-3.5 w-3.5" /> Advanced Human Verification
            </div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-nxt-text md:text-5xl">
              Advanced Human Verification & Security Protection
            </h1>
            <p className="mt-4 text-base leading-relaxed text-nxt-mute">
              Stop bots, prevent fraud and secure your platform with NXT CAPTCHA. Fast, reliable and professional.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="nxt-btn-primary px-6 py-3">Get Started →</Link>
              <Link href="/docs" className="nxt-btn-outline px-6 py-3">View Documentation</Link>
            </div>
          </div>
          <div className="relative flex justify-center">
            <div className="absolute inset-0 rounded-full bg-blue-200/40 blur-3xl" />
            <div className="relative rounded-3xl border border-blue-100 bg-white p-10 shadow-soft">
              <LogoMark size={96} />
            </div>
          </div>
        </div>
        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            { t: 'Human Verification', d: 'Fingerprint, face, math and sliding puzzle challenges with server-side tokens.' },
            { t: 'Anti-Bot Protection', d: 'Block malicious bots and suspicious activity with one-time verification tokens.' },
            { t: 'Unified Solution', d: 'One powerful platform for websites and Telegram bots — one API, multiple layers.' },
          ].map((f) => (
            <div key={f.t} className="nxt-card p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-nxt-sky text-nxt-blue">
                <IconCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-nxt-mute">{f.d}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
