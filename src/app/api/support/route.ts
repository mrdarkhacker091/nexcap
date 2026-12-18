import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb, uid } from '@/lib/store';
import { assistEngine } from '@/lib/citron';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ messages: db().messages.filter((m: any) => m.userId === user.id) });
}
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const text = String(body.body || '').trim();
  if (!text) return NextResponse.json({ error: 'Message required' }, { status: 400 });
  if (body.mode === 'assist') {
    const reply = await assistEngine(`User ${user.name}: ${text}`);
    const msg = { id: uid('msg'), userId: user.id, subject: body.subject || 'Help', body: text, status: 'REPLIED', adminReply: reply, createdAt: new Date().toISOString() };
    writeDb((d) => d.messages.push(msg));
    return NextResponse.json({ message: msg });
  }
  const msg = { id: uid('msg'), userId: user.id, subject: body.subject || 'Support', body: text, status: 'OPEN', createdAt: new Date().toISOString() };
  writeDb((d) => d.messages.push(msg));
  return NextResponse.json({ message: msg });
}
