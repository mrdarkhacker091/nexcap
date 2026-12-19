import { NextResponse } from 'next/server';
import { createSession, publicUser, verifyPassword, sessionCookieOptions } from '@/lib/auth';
import { reloadDb, ensureAdmin } from '@/lib/store';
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
  // Always reload users from disk before login
  const d = reloadDb();
  const user = d.users.find((u) => u.email === email);
  if (!user) {
    return NextResponse.json({ error: 'Invalid login details.' }, { status: 401 });
  }
  if (user.status === 'SUSPENDED') {
    return NextResponse.json({ error: 'Account suspended.' }, { status: 403 });
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'Invalid login details.' }, { status: 401 });
  }
  const token = await createSession(user.id);
  const res = NextResponse.json({ user: publicUser(user) });
  res.cookies.set('nxt_session', token, sessionCookieOptions());
  return res;
}
