import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb } from '@/lib/store';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  return NextResponse.json({ codes: db().codes });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const body = await req.json();
  const code = String(body.code || '').toUpperCase().trim();
  const days = Number(body.days || 30);
  const maxUses = Number(body.maxUses || 1);
  if (!code) return NextResponse.json({ error: 'Code required' }, { status: 400 });
  writeDb((d) => d.codes.push({ code, days, maxUses, usedCount: 0 }));
  return NextResponse.json({ code: { code, days, maxUses, usedCount: 0 } });
}
