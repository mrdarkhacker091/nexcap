import { NextResponse } from 'next/server';
import { writeDb } from '@/lib/store';
import { sendOtpEmail } from '@/lib/mail';
import { CONFIG } from '@/lib/config';
import { signToken } from '@/lib/crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const purpose = String(body.purpose || 'register');
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + CONFIG.otpTtlMs;

    // Store in DB (best effort) AND return signed otpToken so verify works on any server instance
    writeDb((d) => {
      d.otps = (d.otps || []).filter((o) => !(o.email === email && o.purpose === purpose));
      d.otps.push({ email, code, purpose, expiresAt });
    });

    const otpToken = signToken({ email, purpose, code, kind: 'otp' }, Math.floor(CONFIG.otpTtlMs / 1000));

    await sendOtpEmail(email, code, purpose);

    const res = NextResponse.json({
      ok: true,
      message: 'Verification code sent to your email.',
      expiresIn: Math.floor(CONFIG.otpTtlMs / 1000),
      expiresAt,
      otpToken, // client must send this back with the code
    });
    res.cookies.set('nxt_otp', otpToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(CONFIG.otpTtlMs / 1000),
      secure: process.env.VERCEL === '1' || process.env.NODE_ENV === 'production',
    });
    return res;
  } catch (e: any) {
    console.error('OTP send failed', e);
    return NextResponse.json(
      { error: 'Could not send email. Check the Gmail app password and try again.', detail: String(e?.message || e) },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const code = String(body.code || '').trim().replace(/\s+/g, '');
  const purpose = String(body.purpose || 'register');
  const otpToken = String(body.otpToken || '');

  // Prefer signed token (works across serverless instances)
  const { verifySignedToken } = await import('@/lib/crypto');
  const cookies = await import('next/headers').then((m) => m.cookies());
  const cookieToken = cookies.get('nxt_otp')?.value || '';
  const token = otpToken || cookieToken;
  const data = verifySignedToken(token);

  if (
    data &&
    data.kind === 'otp' &&
    data.email === email &&
    data.purpose === purpose &&
    String(data.code) === code
  ) {
    return NextResponse.json({ ok: true });
  }

  // Fallback: DB row
  const { reloadDb, writeDb } = await import('@/lib/store');
  const fresh = reloadDb();
  const row = (fresh.otps || []).find(
    (o) => o.email === email && o.purpose === purpose && String(o.code).trim() === code
  );
  if (!row) return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
  if (row.expiresAt < Date.now()) return NextResponse.json({ error: 'Code expired. Please resend.' }, { status: 400 });
  writeDb((d) => {
    d.otps = (d.otps || []).filter((o) => !(o.email === email && o.purpose === purpose));
  });
  return NextResponse.json({ ok: true });
}
