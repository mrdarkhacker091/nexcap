import { NextResponse } from 'next/server';
import { getSessionUser, uid } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';
import { assistEngine } from '@/lib/citron';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({
    messages: db().chats.filter((c) => c.userId === user.id).slice(-100),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const content = String(body.content || '').trim();
  if (!content) return NextResponse.json({ error: 'Message required' }, { status: 400 });
  writeDb((d) =>
    d.chats.push({
      id: uid('chat'),
      userId: user.id,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    })
  );
  const hist = db()
    .chats.filter((c) => c.userId === user.id)
    .slice(-12)
    .map((c) => `${c.role}: ${c.content}`)
    .join('\n');
  const reply = await assistEngine(`Account ${user.name} <${user.email}>\n${hist}`);
  writeDb((d) =>
    d.chats.push({
      id: uid('chat'),
      userId: user.id,
      role: 'assistant',
      content: reply,
      createdAt: new Date().toISOString(),
    })
  );
  return NextResponse.json({
    messages: db().chats.filter((c) => c.userId === user.id).slice(-100),
  });
}
