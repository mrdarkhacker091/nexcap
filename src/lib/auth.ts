import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { CONFIG } from './config';
import { db, publicUser, writeDb, ensureAdmin, reloadDb, type User } from './store';

const secret = () => new TextEncoder().encode(CONFIG.jwtSecret);

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 10);
}
export async function verifyPassword(p: string, h: string) {
  return bcrypt.compare(p, h);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('14d')
    .sign(secret());
  // Best-effort session log (JWT alone is enough for auth on serverless)
  try {
    writeDb((d) => {
      d.sessions = (d.sessions || []).filter((s) => s.expiresAt > Date.now());
      d.sessions.push({ token, userId, expiresAt: Date.now() + 14 * 86400000 });
    });
  } catch {}
  return token;
}

export function sessionCookieOptions(maxAge = 14 * 86400) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
    secure: process.env.VERCEL === '1' || process.env.NODE_ENV === 'production',
  };
}

/** JWT is source of truth — do not require sessions[] (breaks on Vercel multi-instance) */
export async function getSessionUser(): Promise<User | null> {
  await ensureAdmin();
  const token = cookies().get('nxt_session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const userId = String(payload.sub || '');
    reloadDb();
    const user = db().users.find((u) => u.id === userId);
    if (!user || user.status === 'SUSPENDED') return null;
    return user;
  } catch {
    return null;
  }
}

export { publicUser };
