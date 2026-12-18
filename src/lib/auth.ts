import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { CONFIG } from './config';
import { db, publicUser, writeDb, ensureAdmin, type User } from './store';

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
  writeDb((d) => d.sessions.push({ token, userId, expiresAt: Date.now() + 14 * 86400000 }));
  return token;
}

export async function getSessionUser(): Promise<User | null> {
  await ensureAdmin();
  const token = cookies().get('nxt_session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const sess = db().sessions.find((s) => s.token === token && s.expiresAt > Date.now());
    if (!sess) return null;
    const user = db().users.find((u) => u.id === String(payload.sub));
    if (!user || user.status === 'SUSPENDED') return null;
    return user;
  } catch {
    return null;
  }
}

export { publicUser };
