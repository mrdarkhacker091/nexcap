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
  bio?: string;
  avatar?: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  plan: 'FREE' | 'VIP';
  planUntil?: string | null;
  emailVerified: boolean;
  securityQuestion?: string;
  securityAnswerHash?: string;
  unreadAdmin?: number;
  unreadAi?: number;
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
  adminChats: any[];
  codes: any[];
  otps: { email: string; code: string; expiresAt: number; purpose: string }[];
  events: any[];
  aiProfile: { name: string; bio: string; avatar: string; verified: boolean; tagline?: string; about?: string };
};

const g = globalThis as unknown as { __NXT?: DB };

function empty(): DB {
  return {
    users: [], sessions: [], projects: [], challenges: [], verifications: [],
    messages: [], chats: [], adminChats: [], codes: [], otps: [], events: [],
    aiProfile: {
      name: 'NXT Assistant',
      bio: 'Official NXT CAPTCHA helper. Verified. Helps with verification, projects, API keys and support inside this app.',
      avatar: '',
      verified: true,
      tagline: 'Your CAPTCHA & account assistant',
      about: 'Built for NXT CAPTCHA users. Answers questions about projects, API keys, verification, billing and support inside this app.',
    },
  };
}

/** Writable path: /tmp on Vercel, local data/ otherwise */
function dataDirs(): string[] {
  const dirs: string[] = [];
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    dirs.push(path.join('/tmp', 'nxt-data'));
  }
  dirs.push(path.join(process.cwd(), 'data'));
  return dirs;
}

function filePaths(): string[] {
  return dataDirs().map((d) => path.join(d, 'db.json'));
}

export function db(): DB {
  if (g.__NXT) return g.__NXT;
  return reloadDb();
}

/** Re-read from disk so another write is visible when possible */
export function reloadDb(): DB {
  for (const fp of filePaths()) {
    try {
      if (fs.existsSync(fp)) {
        const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
        if (!data.aiProfile) data.aiProfile = empty().aiProfile;
        if (!Array.isArray(data.otps)) data.otps = [];
        if (!Array.isArray(data.users)) data.users = [];
        if (!Array.isArray(data.sessions)) data.sessions = [];
        g.__NXT = data;
        return g.__NXT!;
      }
    } catch {}
  }
  if (!g.__NXT) g.__NXT = empty();
  return g.__NXT;
}

export function writeDb(fn: (d: DB) => void) {
  const d = reloadDb();
  fn(d);
  g.__NXT = d;
  const payload = JSON.stringify(d, null, 2);
  for (const dir of dataDirs()) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'db.json'), payload);
    } catch {}
  }
}

export function uid(p = 'id') {
  return `${p}_${randomBytes(10).toString('hex')}`;
}

export async function ensureAdmin() {
  const email = CONFIG.adminEmail.toLowerCase();
  const d = reloadDb();
  let u = d.users.find((x) => x.email === email);
  if (!u) {
    u = {
      id: uid('usr'),
      email,
      passwordHash: await bcrypt.hash(CONFIG.adminPassword, 10),
      name: 'Admin',
      bio: 'Platform administrator',
      role: 'ADMIN',
      status: 'ACTIVE',
      plan: 'VIP',
      emailVerified: true,
      unreadAdmin: 0,
      unreadAi: 0,
      createdAt: new Date().toISOString(),
    };
    writeDb((x) => {
      if (!x.users.some((i) => i.email === email)) x.users.push(u!);
    });
  } else {
    writeDb((x) => {
      const row = x.users.find((i) => i.id === u!.id);
      if (row) {
        row.role = 'ADMIN';
        row.plan = 'VIP';
        row.emailVerified = true;
      }
    });
  }
  return u!;
}

export function publicUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone || null,
    bio: u.bio || '',
    avatar: u.avatar || null,
    role: u.role,
    status: u.status,
    plan: u.plan,
    planUntil: u.planUntil || null,
    emailVerified: u.emailVerified,
    verified: u.role === 'ADMIN' || u.plan === 'VIP',
    hasSecurityQuestion: Boolean(u.securityQuestion),
    securityQuestion: u.securityQuestion || null,
    unreadAdmin: u.unreadAdmin || 0,
    unreadAi: u.unreadAi || 0,
    createdAt: u.createdAt,
  };
}
