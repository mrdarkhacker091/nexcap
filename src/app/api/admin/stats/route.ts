import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const d = db();
  return NextResponse.json({
    users: d.users.length,
    vip: d.users.filter((u) => u.plan === 'VIP').length,
    free: d.users.filter((u) => u.plan === 'FREE').length,
    suspended: d.users.filter((u) => u.status === 'SUSPENDED').length,
    projects: d.projects.length,
    web: d.projects.filter((p) => p.type === 'WEBSITE').length,
    tg: d.projects.filter((p) => p.type === 'TELEGRAM').length,
    messages: d.messages.length,
    openMsg: d.messages.filter((m) => m.status === 'OPEN').length,
    verifications: d.verifications.filter((v) => v.success).length,
    events: d.events.length,
  });
}
