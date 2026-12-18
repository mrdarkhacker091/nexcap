import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb, uid } from '@/lib/store';
import { assistEngine } from '@/lib/citron';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ messages: db().chats.filter((c: any) => c.userId === user.id).slice(-100) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const content = String((await req.json()).content || '').trim();
  if (!content) return NextResponse.json({ error: 'Message required' }, { status: 400 });
  writeDb((d) => d.chats.push({ id: uid('chat'), userId: user.id, role: 'user', content, createdAt: new Date().toISOString() }));
  const hist = db().chats.filter((c: any) => c.userId === user.id).slice(-10).map((c: any) => `${c.role}: ${c.content}`).join('\n');
  const reply = await assistEngine(`User ${user.name} (${user.email})\n${hist}`);
  writeDb((d) => d.chats.push({ id: uid('chat'), userId: user.id, role: 'assistant', content: reply, createdAt: new Date().toISOString() }));
  return NextResponse.json({ messages: db().chats.filter((c: any) => c.userId === user.id).slice(-100) });
}
