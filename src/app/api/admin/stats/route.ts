import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const d = db();
  return NextResponse.json({
    users: d.users.length,
    verified: d.verifications.filter((v: any) => v.success).length,
    premium: d.users.filter((u) => u.plan === 'VIP').length,
    projects: d.projects.length,
    openTickets: d.messages.filter((m: any) => m.status === 'OPEN').length,
  });
}
