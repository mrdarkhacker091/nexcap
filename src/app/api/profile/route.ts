import { NextResponse } from 'next/server';
import { getSessionUser, publicUser } from '@/lib/auth';
import { writeDb, db } from '@/lib/store';
import bcrypt from 'bcryptjs';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ user: publicUser(user) });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  writeDb((d) => {
    const u = d.users.find((x) => x.id === user.id);
    if (!u) return;
    if (typeof body.name === 'string' && body.name.trim()) u.name = body.name.trim();
    if (typeof body.phone === 'string') u.phone = body.phone.trim();
    if (typeof body.bio === 'string') u.bio = body.bio.slice(0, 280);
    if (typeof body.avatar === 'string' && body.avatar.startsWith('data:image')) {
      // limit ~600kb data url
      if (body.avatar.length < 800000) u.avatar = body.avatar;
    }
    if (body.securityQuestion && body.securityAnswer) {
      u.securityQuestion = String(body.securityQuestion).slice(0, 120);
      // sync hash in next tick - need async; store plain hash via separate
    }
  });
  if (body.securityQuestion && body.securityAnswer) {
    const hash = await bcrypt.hash(String(body.securityAnswer).trim().toLowerCase(), 10);
    writeDb((d) => {
      const u = d.users.find((x) => x.id === user.id);
      if (u) {
        u.securityQuestion = String(body.securityQuestion).slice(0, 120);
        u.securityAnswerHash = hash;
      }
    });
  }
  const updated = db().users.find((x) => x.id === user.id)!;
  return NextResponse.json({ user: publicUser(updated) });
}
