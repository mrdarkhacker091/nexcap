import { NextResponse } from 'next/server';
import { getSessionUser, publicUser } from '@/lib/auth';
import { ensureAdmin } from '@/lib/store';
export async function GET() {
  await ensureAdmin();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: publicUser(user) });
}
