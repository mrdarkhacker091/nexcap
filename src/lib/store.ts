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
  createdAt: string;
};

export type Project = {
  id: string;
  userId: string;
  type: 'WEBSITE' | 'TELEGRAM';
  name: string;
  publicKey: string;
  secretKey: string;
  siteUrl?: string;
  domain?: string;
  botUsername?: string;
  status: string;
  createdAt: string;
};

export type Challenge = {
  token: string;
  type: string;
  answer: string;
  used: boolean;
  expiresAt: number;
  projectId?: string;
};

export type Message = {
  id: string;
  userId: string;
  subject: string;
  body: string;
  status: string;
  adminReply?: string;
  createdAt: string;
};

export type ChatMsg = {
  id: string;
  userId: string;
  role: string;
  content: string;
  createdAt: string;
};

export type DB = {
  users: User[];
  sessions: { token: string; userId: string; expiresAt: number }[];
  projects: Project[];
  challenges: Challenge[];
  verifications: { token: string; success: boolean; createdAt: string }[];
  messages: Message[];
  chats: ChatMsg[];
  codes: { code: string; days: number; maxUses: number; usedCount: number }[];
  events: { type: string; message: string; createdAt: string }[];
};

const globalStore = globalThis as unknown as { __NX_DB?: DB };

function empty(): DB {
  return {
    users: [],
    sessions: [],
    projects: [],
    challenges: [],
    verifications: [],
    messages: [],
    chats: [],
    codes: [],
    events: [],
  };
}

function filePath() {
  return path.join(process.cwd(), 'data', 'db.json');
}

function load(): DB {
  if (globalStore.__NX_DB) return globalStore.__NX_DB;
  try {
    const fp = filePath();
    if (fs.existsSync(fp)) {
      globalStore.__NX_DB = JSON.parse(fs.readFileSync(fp, 'utf8'));
      return globalStore.__NX_DB!;
    }
  } catch {}
  globalStore.__NX_DB = empty();
  return globalStore.__NX_DB;
}

function save(db: DB) {
  globalStore.__NX_DB = db;
  try {
    const dir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath(), JSON.stringify(db, null, 2));
  } catch {
    // serverless FS may be read-only — memory still works per instance
  }
}

export function db() {
  return load();
}

export function writeDb(mutator: (d: DB) => void) {
  const d = load();
  mutator(d);
  save(d);
  return d;
}

export function uid(prefix = 'id') {
  return `${prefix}_${randomBytes(12).toString('hex')}`;
}

export async function ensureOwner() {
  const d = load();
  const email = CONFIG.ownerEmail.toLowerCase();
  let owner = d.users.find((u) => u.email === email);
  if (!owner) {
    owner = {
      id: uid('usr'),
      email,
      passwordHash: await bcrypt.hash(CONFIG.ownerPassword, 10),
      name: CONFIG.ownerName,
      phone: CONFIG.ownerWhatsapp,
      role: 'ADMIN',
      status: 'ACTIVE',
      plan: 'VIP',
      createdAt: new Date().toISOString(),
    };
    writeDb((x) => x.users.push(owner!));
  } else if (owner.role !== 'ADMIN') {
    writeDb((x) => {
      const u = x.users.find((i) => i.id === owner!.id);
      if (u) u.role = 'ADMIN';
    });
  }
  return owner;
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
    createdAt: u.createdAt,
  };
}
