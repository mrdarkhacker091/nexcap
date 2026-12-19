'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Nav } from '@/components/Nav';
import { LogoMark } from '@/components/Icons';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState<'email' | 'security'>('email');
  const [step, setStep] = useState<'start' | 'reset'>('start');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [otpLeft, setOtpLeft] = useState(0);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpToken, setOtpToken] = useState('');

  useEffect(() => {
    if (otpLeft <= 0) return;
    const t = setInterval(() => setOtpLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [otpLeft]);

  async function start(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mode }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    if (mode === 'security') {
      setQuestion(data.question || '');
      setStep('reset');
    } else {
      setOtpLeft(data.expiresIn || 600);
      if (data.otpToken) setOtpToken(data.otpToken);
      setStep('reset');
      setMsg('Code sent to your email.');
    }
  }

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/forgot', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mode, code, answer, password, otpToken }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || 'Failed');
    setMsg(data.message || 'Password updated.');
  }

  const mm = String(Math.floor(otpLeft / 60)).padStart(2, '0');
  const ss = String(otpLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="nxt-card p-6">
          <div className="mb-4 flex justify-center"><LogoMark size={36} /></div>
          <h1 className="text-center text-xl font-extrabold">Reset password</h1>
          {step === 'start' && (
            <form onSubmit={start} className="mt-4 space-y-3">
              <input className="nxt-input" type="email" required placeholder="Account email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={`rounded-xl border-2 px-3 py-2 text-sm ${mode==='email'?'border-nxt-blue bg-blue-50 dark:bg-blue-950':''}`} onClick={() => setMode('email')}>Email code</button>
                <button type="button" className={`rounded-xl border-2 px-3 py-2 text-sm ${mode==='security'?'border-nxt-blue bg-blue-50 dark:bg-blue-950':''}`} onClick={() => setMode('security')}>Security question</button>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button className="nxt-btn-primary w-full" disabled={loading}>{loading ? 'Please wait…' : 'Continue'}</button>
            </form>
          )}
          {step === 'reset' && (
            <form onSubmit={finish} className="mt-4 space-y-3">
              {mode === 'security' ? (
                <>
                  <p className="text-sm text-mute">{question}</p>
                  <input className="nxt-input" placeholder="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} required />
                </>
              ) : (
                <>
                  <input className="nxt-input" placeholder="Email code" value={code} onChange={(e) => setCode(e.target.value)} required />
                  <p className="text-xs text-mute">{otpLeft > 0 ? `Expires in ${mm}:${ss}` : 'Code expired — go back and resend'}</p>
                </>
              )}
              <input className="nxt-input" type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              {error && <p className="text-sm text-red-500">{error}</p>}
              {msg && <p className="text-sm text-green-600">{msg}</p>}
              <button className="nxt-btn-primary w-full" disabled={loading}>{loading ? 'Saving…' : 'Update password'}</button>
              <button type="button" className="nxt-btn-outline w-full" onClick={() => setStep('start')}>Back</button>
            </form>
          )}
          <p className="mt-4 text-center text-sm text-mute"><Link href="/login" className="text-nxt-blue font-semibold">Back to login</Link></p>
        </div>
      </div>
    </div>
  );
}
