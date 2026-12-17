import { NextResponse } from 'next/server';
import { signToken } from '@/lib/crypto';
import { db, writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json();
  const verificationId = String(body.verificationId || '');
  const progress = Number(body.progress || 0);
  const ch = db().challenges.find((c) => c.token === verificationId);
  if (!ch) return NextResponse.json({ success: false, error: 'Invalid session' }, { status: 400 });
  if (ch.used) return NextResponse.json({ success: false, error: 'Already used' }, { status: 400 });
  if (ch.expiresAt < Date.now()) return NextResponse.json({ success: false, error: 'Expired' }, { status: 400 });
  if (progress < 100) return NextResponse.json({ success: false, error: 'Scan incomplete', progress });
  writeDb((d) => {
    const c = d.challenges.find((x) => x.token === verificationId);
    if (c) c.used = true;
    d.verifications.push({ token: verificationId, success: true, createdAt: new Date().toISOString() });
  });
  const gateToken = signToken({ kind: 'human_gate', method: ch.type, ok: true }, 900);
  return NextResponse.json({ success: true, gateToken, message: 'Verification successful.' });
}
