import { NextResponse } from 'next/server';
import { signToken } from '@/lib/crypto';
import { db, writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json();
  const challengeId = String(body.challengeId || '');
  const answer = String(body.answer ?? '').trim().toLowerCase();
  const ch = db().challenges.find((c) => c.token === challengeId);
  if (!ch) return NextResponse.json({ success: false, error: 'Invalid challenge.' }, { status: 400 });
  if (ch.used) return NextResponse.json({ success: false, error: 'Already used.' }, { status: 400 });
  if (ch.expiresAt < Date.now()) return NextResponse.json({ success: false, error: 'Expired.' }, { status: 400 });
  const ok = answer === String(ch.answer).toLowerCase();
  writeDb((d) => {
    const c = d.challenges.find((x) => x.token === challengeId);
    if (c) c.used = true;
    d.verifications.push({ token: challengeId, success: ok, createdAt: new Date().toISOString() });
  });
  if (!ok) return NextResponse.json({ success: false, error: 'Incorrect answer.' });
  return NextResponse.json({
    success: true,
    verificationToken: signToken({ ch: challengeId, ok: true }, 300),
    message: 'Verification successful. Continue to login or next step.',
  });
}
