import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const messages = db().messages.map((m: any) => {
    const u = db().users.find((x) => x.id === m.userId);
    return { ...m, user: u ? { name: u.name, email: u.email } : null };
  }).reverse();
  return NextResponse.json({ messages });
}
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  writeDb((d) => {
    const m = d.messages.find((x: any) => x.id === body.id);
    if (m) { m.adminReply = body.reply; m.status = 'REPLIED'; }
  });
  return NextResponse.json({ ok: true });
}
