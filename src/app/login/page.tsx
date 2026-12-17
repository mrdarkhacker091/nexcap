'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { HumanGate } from '@/components/HumanGate';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'verify' | 'form'>('verify');
  const [gateToken, setGateToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-lg px-4 py-12">
        {step === 'verify' ? (
          <div className="space-y-4">
            <HumanGate onVerified={setGateToken} />
            <button className="nx-btn-primary w-full" disabled={!gateToken} onClick={() => gateToken && setStep('form')}>Next — Login</button>
            <p className="text-center text-sm text-nexus-mute">New? <Link className="text-nexus-blue" href="/register">Create account</Link></p>
          </div>
        ) : (
          <form onSubmit={submit} className="nx-card space-y-3 p-6">
            <h1 className="font-display text-2xl font-bold">Login</h1>
            <input className="nx-input" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="nx-input" type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button className="nx-btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
