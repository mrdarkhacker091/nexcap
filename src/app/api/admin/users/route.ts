import { NextResponse } from 'next/server';
import { getSessionUser, publicUser } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const q = new URL(req.url).searchParams.get('q')?.toLowerCase() || '';
  let users = db().users.map((u) => publicUser(u));
  if (q) users = users.filter((u) => u.email.includes(q) || u.name.toLowerCase().includes(q) || (u.phone || '').includes(q));
  users.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return NextResponse.json({ users });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const id = String(body.id || '');
  writeDb((d) => {
    const u = d.users.find((x) => x.id === id);
    if (!u) return;
    if (body.status) u.status = body.status;
    if (body.plan === 'VIP') {
      u.plan = 'VIP';
      u.planUntil = new Date(Date.now() + (Number(body.days) || 30) * 86400000).toISOString();
    }
    if (body.plan === 'FREE') {
      u.plan = 'FREE';
      u.planUntil = null;
    }
  });
  const u = db().users.find((x) => x.id === id);
  return NextResponse.json({ user: u ? publicUser(u) : null });
}
