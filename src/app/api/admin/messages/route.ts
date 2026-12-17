import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const messages = db().messages
    .map((m) => ({
      ...m,
      user: db().users.find((u) => u.id === m.userId)
        ? {
            name: db().users.find((u) => u.id === m.userId)!.name,
            email: db().users.find((u) => u.id === m.userId)!.email,
            phone: db().users.find((u) => u.id === m.userId)!.phone,
          }
        : null,
    }))
    .reverse();
  return NextResponse.json({ messages });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const id = String(body.id || '');
  const reply = String(body.reply || '').trim();
  writeDb((d) => {
    const m = d.messages.find((x) => x.id === id);
    if (m) {
      m.adminReply = reply;
      m.status = 'REPLIED';
    }
  });
  return NextResponse.json({ ok: true });
}
