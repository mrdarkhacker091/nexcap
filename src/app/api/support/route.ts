import { NextResponse } from 'next/server';
import { getSessionUser, uid } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';
import { assistEngine } from '@/lib/citron';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ messages: db().messages.filter((m) => m.userId === user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const text = String(body.body || body.message || '').trim();
  const subject = String(body.subject || 'Support').trim();
  const mode = String(body.mode || 'owner');
  if (!text) return NextResponse.json({ error: 'Message required' }, { status: 400 });
  if (mode === 'assist') {
    const reply = await assistEngine(`User ${user.name} (${user.email}): ${text}`);
    const msg = {
      id: uid('msg'),
      userId: user.id,
      subject,
      body: text,
      status: 'REPLIED',
      adminReply: reply,
      createdAt: new Date().toISOString(),
    };
    writeDb((d) => d.messages.push(msg));
    return NextResponse.json({ message: msg, assisted: true });
  }
  const msg = {
    id: uid('msg'),
    userId: user.id,
    subject,
    body: text,
    status: 'OPEN',
    createdAt: new Date().toISOString(),
  };
  writeDb((d) => d.messages.push(msg));
  return NextResponse.json({ message: msg });
}
