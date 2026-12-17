'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { HumanGate } from '@/components/HumanGate';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'verify' | 'form'>('verify');
  const [gateToken, setGateToken] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, gateToken }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    router.push('/dashboard');
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-lg px-4 py-12">
        {step === 'verify' ? (
          <div className="space-y-4">
            <HumanGate onVerified={setGateToken} />
            <button className="nx-btn-primary w-full" disabled={!gateToken} onClick={() => gateToken && setStep('form')}>Next — Create account</button>
            <p className="text-center text-sm text-nexus-mute">Have an account? <Link className="text-nexus-blue" href="/login">Login</Link></p>
          </div>
        ) : (
          <form onSubmit={submit} className="nx-card space-y-3 p-6">
            <h1 className="font-display text-2xl font-bold">Create account</h1>
            <input className="nx-input" placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="nx-input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="nx-input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="nx-input" type="password" placeholder="Password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button className="nx-btn-primary w-full" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
