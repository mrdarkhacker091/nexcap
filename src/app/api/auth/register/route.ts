import { NextResponse } from 'next/server';
import { createSession, hashPassword, publicUser, uid } from '@/lib/auth';
import { writeDb, ensureOwner } from '@/lib/store';
import { verifySignedToken } from '@/lib/crypto';

export async function POST(req: Request) {
  await ensureOwner();
  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const name = String(body.name || '').trim();
  const phone = body.phone ? String(body.phone).trim() : undefined;
  const gateToken = String(body.gateToken || '');
  if (!verifySignedToken(gateToken)) {
    return NextResponse.json({ error: 'Human verification required.' }, { status: 403 });
  }
  if (!email || !password || !name || password.length < 6) {
    return NextResponse.json({ error: 'Name, email, password (min 6) required.' }, { status: 400 });
  }
  let created: any;
  writeDb((d) => {
    if (d.users.some((u) => u.email === email)) {
      created = { error: 'Email already registered.' };
      return;
    }
    const user = {
      id: uid('usr'),
      email,
      passwordHash: '', // set below async - need hash first
      name,
      phone,
      role: 'USER' as const,
      status: 'ACTIVE' as const,
      plan: 'FREE' as const,
      createdAt: new Date().toISOString(),
    };
    created = user;
    d.users.push(user);
    d.events.push({ type: 'REGISTER', message: email, createdAt: new Date().toISOString() });
  });
  if (created?.error) return NextResponse.json({ error: created.error }, { status: 409 });
  const passwordHash = await hashPassword(password);
  writeDb((d) => {
    const u = d.users.find((x) => x.id === created.id);
    if (u) u.passwordHash = passwordHash;
  });
  const token = await createSession(created.id);
  const res = NextResponse.json({ user: publicUser({ ...created, passwordHash }) });
  res.cookies.set('nexus_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 14 * 86400 });
  return res;
}
