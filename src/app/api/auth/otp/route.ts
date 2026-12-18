import { NextResponse } from 'next/server';
import { writeDb, db } from '@/lib/store';
import { sendOtpEmail } from '@/lib/mail';
import { CONFIG } from '@/lib/config';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const purpose = String(body.purpose || 'register');
    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    writeDb((d) => {
      d.otps = d.otps.filter((o) => o.email !== email || o.purpose !== purpose);
      d.otps.push({ email, code, purpose, expiresAt: Date.now() + CONFIG.otpTtlMs });
    });
    await sendOtpEmail(email, code, purpose);
    return NextResponse.json({ ok: true, message: 'Verification code sent to your email.' });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed to send code' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  const purpose = String(body.purpose || 'register');
  const row = db().otps.find((o) => o.email === email && o.purpose === purpose && o.code === code);
  if (!row) return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
  if (row.expiresAt < Date.now()) return NextResponse.json({ error: 'Code expired' }, { status: 400 });
  writeDb((d) => {
    d.otps = d.otps.filter((o) => !(o.email === email && o.purpose === purpose));
  });
  return NextResponse.json({ ok: true });
}
