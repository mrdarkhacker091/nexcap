import fs from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { CONFIG } from './config';

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  plan: 'FREE' | 'VIP';
  planUntil?: string | null;
  emailVerified: boolean;
  createdAt: string;
};

export type DB = {
  users: User[];
  sessions: { token: string; userId: string; expiresAt: number }[];
  projects: any[];
  challenges: any[];
  verifications: any[];
  messages: any[];
  chats: any[];
  codes: any[];
  otps: { email: string; code: string; expiresAt: number; purpose: string }[];
  events: any[];
};

const g = globalThis as unknown as { __NXT?: DB };

function empty(): DB {
  return {
    users: [], sessions: [], projects: [], challenges: [], verifications: [],
    messages: [], chats: [], codes: [], otps: [], events: [],
  };
}

function fp() {
  return path.join(process.cwd(), 'data', 'db.json');
}

export function db(): DB {
  if (g.__NXT) return g.__NXT;
  try {
    if (fs.existsSync(fp())) {
      g.__NXT = JSON.parse(fs.readFileSync(fp(), 'utf8'));
      return g.__NXT!;
    }
  } catch {}
  g.__NXT = empty();
  return g.__NXT;
}

export function writeDb(fn: (d: DB) => void) {
  const d = db();
  fn(d);
  g.__NXT = d;
  try {
    const dir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fp(), JSON.stringify(d, null, 2));
  } catch {}
}

export function uid(p = 'id') {
  return `${p}_${randomBytes(10).toString('hex')}`;
}

export async function ensureAdmin() {
  const email = CONFIG.adminEmail.toLowerCase();
  const d = db();
  let u = d.users.find((x) => x.email === email);
  if (!u) {
    u = {
      id: uid('usr'),
      email,
      passwordHash: await bcrypt.hash(CONFIG.adminPassword, 10),
      name: 'Admin',
      role: 'ADMIN',
      status: 'ACTIVE',
      plan: 'VIP',
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };
    writeDb((x) => x.users.push(u!));
  }
  return u;
}

export function publicUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone || null,
    role: u.role,
    status: u.status,
    plan: u.plan,
    planUntil: u.planUntil || null,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt,
  };
}
