import { NextResponse } from 'next/server';
import { createSession, hashPassword, publicUser, sessionCookieOptions } from '@/lib/auth';
import { writeDb, uid, ensureAdmin, db, reloadDb } from '@/lib/store';
import { verifySignedToken } from '@/lib/crypto';
import bcrypt from 'bcryptjs';
import { sendOtpEmail } from '@/lib/mail';
import { CONFIG } from '@/lib/config';

export async function POST(req: Request) {
  await ensureAdmin();
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const name = String(body.name || '').trim();
  const phone = body.phone ? String(body.phone).trim() : undefined;
  const gateToken = String(body.gateToken || '');
  const otp = String(body.otp || '').trim().replace(/\s+/g, '');
  const securityQuestion = body.securityQuestion ? String(body.securityQuestion).trim() : '';
  const securityAnswer = body.securityAnswer ? String(body.securityAnswer).trim().toLowerCase() : '';

  if (!verifySignedToken(gateToken)) {
    return NextResponse.json({ error: 'Please pass NXT CAPTCHA first.' }, { status: 403 });
  }
  if (!email || !password || !name || password.length < 6) {
    return NextResponse.json({ error: 'Name, email and password (min 6) are required.' }, { status: 400 });
  }
  if (db().users.some((u) => u.email === email)) {
    return NextResponse.json({ error: 'Email already registered.' }, { status: 409 });
  }

  // OTP: prefer signed otpToken (works on Vercel multi-instance), else DB
  const otpToken = String(body.otpToken || '');
  if (otp) {
    let ok = false;
    if (otpToken) {
      const data = verifySignedToken(otpToken);
      if (
        data &&
        data.kind === 'otp' &&
        data.email === email &&
        data.purpose === 'register' &&
        String(data.code) === otp
      ) {
        ok = true;
      }
    }
    if (!ok) {
      const fresh = reloadDb();
      const row = (fresh.otps || []).find(
        (o) => o.email === email && o.purpose === 'register' && String(o.code).trim() === otp
      );
      if (row && row.expiresAt >= Date.now()) ok = true;
    }
    if (!ok) {
      return NextResponse.json({ error: 'Invalid or expired verification code.' }, { status: 400 });
    }
    writeDb((d) => {
      d.otps = (d.otps || []).filter((o) => !(o.email === email && o.purpose === 'register'));
    });
  }

  const passwordHash = await hashPassword(password);
  const securityAnswerHash = securityAnswer ? await bcrypt.hash(securityAnswer, 10) : undefined;
  const user = {
    id: uid('usr'),
    email,
    passwordHash,
    name,
    phone,
    role: 'USER' as const,
    status: 'ACTIVE' as const,
    plan: 'FREE' as const,
    emailVerified: Boolean(otp),
    securityQuestion: securityQuestion || undefined,
    securityAnswerHash,
    createdAt: new Date().toISOString(),
  };
  writeDb((d) => {
    d.users.push(user);
    d.events.push({ type: 'REGISTER', message: email, createdAt: new Date().toISOString() });
  });

  // If no OTP yet, send one for confirmation (non-blocking account create with captcha)
  if (!otp) {
    try {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      writeDb((d) => {
        d.otps.push({ email, code, purpose: 'register', expiresAt: Date.now() + CONFIG.otpTtlMs });
      });
      await sendOtpEmail(email, code, 'register');
    } catch {}
  }

  const token = await createSession(user.id);
  const res = NextResponse.json({ user: publicUser(user), otpSent: !otp });
  res.cookies.set('nxt_session', token, sessionCookieOptions());
  return res;
}
