import { NextResponse } from 'next/server';
import { getSessionUser, uid } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';
import { randomKey } from '@/lib/crypto';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const projects = db().projects.filter((p) => p.userId === user.id);
  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || '').trim();
  if (!name) return NextResponse.json({ error: 'Project name required' }, { status: 400 });
  const count = db().projects.filter((p) => p.userId === user.id).length;
  if (user.plan !== 'VIP' && count >= 3) {
    return NextResponse.json({ error: 'Free plan limit (3). Upgrade to VIP.' }, { status: 403 });
  }
  const publicKey = randomKey('pk');
  const secretKey = randomKey('sk');
  const project = {
    id: uid('prj'),
    userId: user.id,
    type: (String(body.type || 'WEBSITE').toUpperCase() === 'TELEGRAM' ? 'TELEGRAM' : 'WEBSITE') as 'WEBSITE' | 'TELEGRAM',
    name,
    publicKey,
    secretKey,
    siteUrl: body.siteUrl,
    domain: body.domain,
    botUsername: body.botUsername,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
  writeDb((d) => d.projects.push(project));
  return NextResponse.json({ project: { ...project, apiBase: '' } });
}
