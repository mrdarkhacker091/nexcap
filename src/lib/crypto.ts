import crypto from 'crypto';
import { CONFIG } from './config';

export function randomKey(prefix = 'nx') {
  return `${prefix}_${crypto.randomBytes(14).toString('hex')}`;
}

export function signToken(payload: object, ttlSec = 900) {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + ttlSec * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', CONFIG.jwtSecret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySignedToken(token: string) {
  const [body, sig] = (token || '').split('.');
  if (!body || !sig) return null;
  const expect = crypto.createHmac('sha256', CONFIG.jwtSecret).update(body).digest('base64url');
  try {
    if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}
