import { NextResponse } from 'next/server';
import { db, writeDb, reloadDb } from '@/lib/store';
import { hashPassword } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/mail';
import { CONFIG } from '@/lib/config';
import { signToken, verifySignedToken } from '@/lib/crypto';
import bcrypt from 'bcryptjs';

/** POST: start reset — mode email | security */
export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const mode = String(body.mode || 'email');
  const user = db().users.find((u) => u.email === email);
  if (!user) return NextResponse.json({ error: 'If that email exists, instructions were sent.' });

  if (mode === 'security') {
    if (!user.securityQuestion) {
      return NextResponse.json({ error: 'No security question set for this account. Use email code instead.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true, mode: 'security', question: user.securityQuestion });
  }

  // email OTP
  const code = String(Math.floor(100000 + Math.random() * 900000));
  writeDb((d) => {
    d.otps = d.otps.filter((o) => !(o.email === email && o.purpose === 'forgot'));
    d.otps.push({ email, code, purpose: 'forgot', expiresAt: Date.now() + CONFIG.otpTtlMs });
  });
  const otpToken = signToken({ email, purpose: 'forgot', code, kind: 'otp' }, Math.floor(CONFIG.otpTtlMs / 1000));
  try {
    await sendOtpEmail(email, code, 'forgot');
  } catch (e: any) {
    return NextResponse.json({ error: 'Could not send email.', detail: String(e?.message || e) }, { status: 500 });
  }
  return NextResponse.json({ ok: true, mode: 'email', expiresIn: Math.floor(CONFIG.otpTtlMs / 1000), otpToken });
}

/** PUT: complete reset */
export async function PUT(req: Request) {
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const mode = String(body.mode || 'email');
  if (password.length < 6) return NextResponse.json({ error: 'Password min 6 characters' }, { status: 400 });
  const user = db().users.find((u) => u.email === email);
  if (!user) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

  if (mode === 'security') {
    const ans = String(body.answer || '').trim().toLowerCase();
    if (!user.securityAnswerHash || !(await bcrypt.compare(ans, user.securityAnswerHash))) {
      return NextResponse.json({ error: 'Incorrect security answer' }, { status: 400 });
    }
  } else {
    const code = String(body.code || '').trim().replace(/\s+/g, '');
    const fresh = reloadDb();
    const row = (fresh.otps || []).find(
      (o) => o.email === email && o.purpose === 'forgot' && String(o.code).trim() === code
    );
    if (!row) return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
    if (row.expiresAt < Date.now()) return NextResponse.json({ error: 'Code expired' }, { status: 400 });
    writeDb((d) => {
      d.otps = (d.otps || []).filter((o) => !(o.email === email && o.purpose === 'forgot'));
    });
  }

  const passwordHash = await hashPassword(password);
  writeDb((d) => {
    const u = d.users.find((x) => x.id === user.id);
    if (u) u.passwordHash = passwordHash;
  });
  return NextResponse.json({ ok: true, message: 'Password updated. You can login now.' });
}
