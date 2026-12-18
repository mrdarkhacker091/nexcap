'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { NxtCaptchaBox } from '@/components/NxtCaptchaBox';
import { HumanVerifyFlow } from '@/components/HumanVerifyFlow';
import { LogoMark, IconMail, IconLock } from '@/components/Icons';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'form' | 'verify'>('form');
  const [gateToken, setGateToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!gateToken) return setError('Please pass NXT CAPTCHA first.');
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, gateToken }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    router.push(data.user?.role === 'ADMIN' ? '/admin' : '/dashboard');
  }

  if (mode === 'verify') {
    return (
      <div className="min-h-screen bg-nxt-soft px-4 py-10">
        <HumanVerifyFlow onCancel={() => setMode('form')} onSuccess={(t) => { setGateToken(t); setMode('form'); }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="nxt-card p-6 md:p-8">
          <div className="mb-6 text-center">
            <div className="flex justify-center"><LogoMark size={40} /></div>
            <h1 className="mt-3 text-2xl font-extrabold">Welcome Back</h1>
            <p className="text-sm text-nxt-mute">Login to your account</p>
          </div>
          <form onSubmit={submit} className="space-y-3.5">
            <div>
              <label className="nxt-label">Email Address</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-nxt-mute"><IconMail className="h-4 w-4" /></span>
                <input className="nxt-input pl-9" type="email" placeholder="Enter your email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="nxt-label">Password</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-nxt-mute"><IconLock className="h-4 w-4" /></span>
                <input className="nxt-input pl-9" type="password" placeholder="Enter your password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            <NxtCaptchaBox verified={Boolean(gateToken)} onStart={() => setMode('verify')} />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="nxt-btn-primary w-full py-3" disabled={loading || !gateToken}>{loading ? 'Signing in…' : 'Login'}</button>
          </form>
          <p className="mt-4 text-center text-sm text-nxt-mute">
            Don&apos;t have an account? <Link href="/register" className="font-semibold text-nxt-blue">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
