import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb, uid } from '@/lib/store';
import { assistEngine } from '@/lib/citron';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const kind = new URL(req.url).searchParams.get('kind') || 'ai';
  const markRead = new URL(req.url).searchParams.get('read') === '1';

  if (kind === 'admin') {
    if (markRead) {
      writeDb((d) => {
        const u = d.users.find((x) => x.id === user.id);
        if (u) u.unreadAdmin = 0;
      });
    }
    if (user.role === 'ADMIN') {
      return NextResponse.json({
        messages: db().adminChats,
        aiProfile: db().aiProfile,
      });
    }
    return NextResponse.json({
      messages: db().adminChats.filter((m: any) => m.userId === user.id),
      unread: db().users.find((u) => u.id === user.id)?.unreadAdmin || 0,
      aiProfile: db().aiProfile,
    });
  }

  // AI thread
  if (markRead) {
    writeDb((d) => {
      const u = d.users.find((x) => x.id === user.id);
      if (u) u.unreadAi = 0;
    });
  }
  return NextResponse.json({
    messages: db().chats.filter((c: any) => c.userId === user.id).slice(-200),
    unread: db().users.find((u) => u.id === user.id)?.unreadAi || 0,
    aiProfile: db().aiProfile,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const content = String(body.content || '').trim();
  const kind = String(body.kind || 'ai');
  if (!content) return NextResponse.json({ error: 'Message required' }, { status: 400 });

  if (kind === 'admin') {
    if (user.role === 'ADMIN') {
      const toUserId = String(body.toUserId || '');
      writeDb((d) => {
        d.adminChats.push({
          id: uid('adm'),
          userId: toUserId,
          from: 'ADMIN',
          content,
          createdAt: new Date().toISOString(),
        });
        const u = d.users.find((x) => x.id === toUserId);
        if (u) u.unreadAdmin = (u.unreadAdmin || 0) + 1;
      });
      return NextResponse.json({
        messages: db().adminChats.filter((m: any) => m.userId === toUserId),
      });
    }
    writeDb((d) => {
      d.adminChats.push({
        id: uid('adm'),
        userId: user.id,
        from: 'USER',
        userName: user.name,
        userEmail: user.email,
        content,
        createdAt: new Date().toISOString(),
      });
      d.messages.push({
        id: uid('msg'),
        userId: user.id,
        subject: 'Contact admin',
        body: content,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      });
      // notify admin accounts
      d.users.forEach((u) => {
        if (u.role === 'ADMIN') u.unreadAdmin = (u.unreadAdmin || 0) + 1;
      });
    });
    return NextResponse.json({
      messages: db().adminChats.filter((m: any) => m.userId === user.id),
    });
  }

  // AI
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
    .chats.filter((c: any) => c.userId === user.id)
    .slice(-12)
    .map((c: any) => `${c.role}: ${c.content}`)
    .join('\n');
  const profile = db().aiProfile;
  const reply = await assistEngine(
    `You are ${profile.name}. ${profile.bio}\nUser ${user.name} (${user.email}) plan=${user.plan}\n${hist}`
  );
  writeDb((d) => {
    d.chats.push({
      id: uid('chat'),
      userId: user.id,
      role: 'assistant',
      content: reply,
      createdAt: new Date().toISOString(),
    });
    // if user is offline-style, still store; badge optional for AI replies
    const u = d.users.find((x) => x.id === user.id);
    if (u) u.unreadAi = (u.unreadAi || 0) + 1;
  });
  return NextResponse.json({
    messages: db().chats.filter((c: any) => c.userId === user.id).slice(-200),
    aiProfile: db().aiProfile,
  });
}

/** Admin updates AI profile */
export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  writeDb((d) => {
    if (!d.aiProfile) {
      d.aiProfile = {
        name: 'NXT Assistant',
        bio: '',
        avatar: '',
        verified: true,
        tagline: '',
        about: '',
      };
    }
    if (typeof body.name === 'string' && body.name.trim()) d.aiProfile.name = body.name.trim().slice(0, 60);
    if (typeof body.bio === 'string') d.aiProfile.bio = body.bio.slice(0, 300);
    if (typeof body.tagline === 'string') d.aiProfile.tagline = body.tagline.slice(0, 120);
    if (typeof body.about === 'string') d.aiProfile.about = body.about.slice(0, 600);
    if (typeof body.avatar === 'string' && body.avatar.startsWith('data:image') && body.avatar.length < 800000) {
      d.aiProfile.avatar = body.avatar;
    }
    if (body.avatar === '' || body.avatar === null) d.aiProfile.avatar = '';
    d.aiProfile.verified = true;
  });
  return NextResponse.json({ aiProfile: db().aiProfile });
}
