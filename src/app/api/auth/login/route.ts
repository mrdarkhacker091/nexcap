import { NextResponse } from 'next/server';
import { createSession, publicUser, verifyPassword } from '@/lib/auth';
import { db, ensureAdmin } from '@/lib/store';
import { verifySignedToken } from '@/lib/crypto';

export async function POST(req: Request) {
  await ensureAdmin();
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const gateToken = String(body.gateToken || '');
  if (!verifySignedToken(gateToken)) {
    return NextResponse.json({ error: 'Please pass NXT CAPTCHA first.' }, { status: 403 });
  }
  const user = db().users.find((u) => u.email === email);
  if (!user) return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  if (user.status === 'SUSPENDED') return NextResponse.json({ error: 'Account suspended.' }, { status: 403 });
  if (!(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }
  const token = await createSession(user.id);
  const res = NextResponse.json({ user: publicUser(user) });
  res.cookies.set('nxt_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 14 * 86400 });
  return res;
}
