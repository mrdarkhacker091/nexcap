import { NextResponse } from 'next/server';
import { randomKey } from '@/lib/crypto';
import { writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const method = String((body as any).method || 'fingerprint');
  const token = randomKey('vf');
  writeDb((d) => {
    d.challenges.push({ token, type: method, answer: 'completed', used: false, expiresAt: Date.now() + 600000 });
  });
  return NextResponse.json({ verificationId: token, method });
}
