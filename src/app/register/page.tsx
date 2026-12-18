'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { NxtCaptchaBox } from '@/components/NxtCaptchaBox';
import { HumanVerifyFlow } from '@/components/HumanVerifyFlow';
import { LogoMark, IconUser, IconMail, IconLock } from '@/components/Icons';

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'form' | 'verify'>('form');
  const [gateToken, setGateToken] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendOtp() {
    if (!form.email) return setError('Enter email first');
    setError('');
    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email, purpose: 'register' }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Could not send code');
    setOtpSent(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!gateToken) return setError('Please pass NXT CAPTCHA first.');
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, gateToken, otp }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    router.push('/dashboard');
  }

  if (mode === 'verify') {
    return (
      <div className="min-h-screen bg-nxt-soft px-4 py-10">
        <HumanVerifyFlow
          onCancel={() => setMode('form')}
          onSuccess={(token) => {
            setGateToken(token);
            setMode('form');
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto flex max-w-md flex-col px-4 py-10">
        <div className="nxt-card p-6 md:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <LogoMark size={40} />
            <h1 className="mt-3 text-2xl font-extrabold">Create Account</h1>
            <p className="mt-1 text-sm text-nxt-mute">Join us to get started</p>
          </div>
          <form onSubmit={submit} className="space-y-3.5">
            <div>
              <label className="nxt-label">Full Name</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-nxt-mute"><IconUser className="h-4 w-4" /></span>
                <input className="nxt-input pl-9" placeholder="Enter your full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="nxt-label">Email Address</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-nxt-mute"><IconMail className="h-4 w-4" /></span>
                <input className="nxt-input pl-9" type="email" placeholder="Enter your email address" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="nxt-label">Phone Number</label>
              <input className="nxt-input" placeholder="Enter your phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Password</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-2.5 text-nxt-mute"><IconLock className="h-4 w-4" /></span>
                <input className="nxt-input pl-9" type="password" placeholder="Create a strong password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
            </div>

            <div className="flex gap-2">
              <input className="nxt-input" placeholder="Email verification code (optional)" value={otp} onChange={(e) => setOtp(e.target.value)} />
              <button type="button" className="nxt-btn-outline whitespace-nowrap" onClick={sendOtp}>{otpSent ? 'Resend' : 'Send code'}</button>
            </div>

            <NxtCaptchaBox verified={Boolean(gateToken)} onStart={() => setMode('verify')} />

            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="nxt-btn-primary w-full py-3" disabled={loading || !gateToken}>
              {loading ? 'Creating…' : 'Create Account'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-nxt-mute">
            Already have an account? <Link href="/login" className="font-semibold text-nxt-blue">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
