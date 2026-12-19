'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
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
  const [otpToken, setOtpToken] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLeft, setOtpLeft] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    securityQuestion: 'What is the name of your first school?',
    securityAnswer: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (otpLeft <= 0) return;
    const t = setInterval(() => setOtpLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [otpLeft]);

  async function sendOtp() {
    if (!form.email) return setError('Enter email first');
    setError('');
    setSendingOtp(true);
    const res = await fetch('/api/auth/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email, purpose: 'register' }),
    });
    const data = await res.json();
    setSendingOtp(false);
    if (!res.ok) return setError(data.error || data.detail || 'Could not send code');
    setOtpSent(true);
    setOtpLeft(data.expiresIn || 600);
    if (data.otpToken) setOtpToken(data.otpToken);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!gateToken) return setError('Please pass NXT CAPTCHA first.');
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, gateToken, otp, otpToken }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    router.push('/dashboard');
  }

  if (mode === 'verify') {
    return (
      <div className="min-h-screen px-4 py-10">
        <HumanVerifyFlow onCancel={() => setMode('form')} onSuccess={(token) => { setGateToken(token); setMode('form'); }} />
      </div>
    );
  }

  const mm = String(Math.floor(otpLeft / 60)).padStart(2, '0');
  const ss = String(otpLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="nxt-card p-6 md:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <LogoMark size={40} />
            <h1 className="mt-3 text-2xl font-extrabold">Create Account</h1>
            <p className="mt-1 text-sm text-mute">Join us to get started</p>
          </div>
          <form onSubmit={submit} className="space-y-3.5">
            <div>
              <label className="nxt-label">Full Name</label>
              <input className="nxt-input" placeholder="Enter your full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Email Address</label>
              <input className="nxt-input" type="email" placeholder="Enter your email address" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Phone Number</label>
              <input className="nxt-input" placeholder="Enter your phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Password</label>
              <input className="nxt-input" type="password" placeholder="Create a strong password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Security question (for password recovery)</label>
              <select className="nxt-input" value={form.securityQuestion} onChange={(e) => setForm({ ...form, securityQuestion: e.target.value })}>
                <option>What is the name of your first school?</option>
                <option>What is your favorite food?</option>
                <option>What city were you born in?</option>
                <option>What is your pet&apos;s name?</option>
              </select>
              <input className="nxt-input mt-2" placeholder="Your answer" value={form.securityAnswer} onChange={(e) => setForm({ ...form, securityAnswer: e.target.value })} />
            </div>
            <div>
              <label className="nxt-label">Email verification code</label>
              <div className="flex gap-2">
                <input className="nxt-input" placeholder="6-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} />
                <button type="button" className="nxt-btn-outline whitespace-nowrap" disabled={sendingOtp || otpLeft > 0} onClick={sendOtp}>
                  {sendingOtp ? 'Sending…' : otpLeft > 0 ? `${mm}:${ss}` : otpSent ? 'Resend code' : 'Send code'}
                </button>
              </div>
              {otpLeft > 0 && <p className="mt-1 text-xs text-mute">Code expires in {mm}:{ss}. Check your inbox (Primary / All Mail).</p>}
            </div>
            <NxtCaptchaBox verified={Boolean(gateToken)} onStart={() => setMode('verify')} />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="nxt-btn-primary w-full py-3" disabled={loading || !gateToken}>{loading ? 'Creating…' : 'Create Account'}</button>
          </form>
          <p className="mt-4 text-center text-sm text-mute">
            Already have an account? <Link href="/login" className="font-semibold text-nxt-blue">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
