import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const code = String((await req.json()).code || '').toUpperCase().trim();
  let result: any = null;
  writeDb((d) => {
    const row = d.codes.find((c) => c.code === code);
    if (!row) {
      result = { error: 'Invalid code' };
      return;
    }
    if (row.usedCount >= row.maxUses) {
      result = { error: 'Code fully used' };
      return;
    }
    row.usedCount += 1;
    const u = d.users.find((x) => x.id === user.id);
    if (u) {
      u.plan = 'VIP';
      u.planUntil = new Date(Date.now() + row.days * 86400000).toISOString();
      result = { ok: true, days: row.days, planUntil: u.planUntil };
    }
  });
  if (result?.error) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}
