import { NextResponse } from 'next/server';
import { getSessionUser, publicUser } from '@/lib/auth';
import { ensureOwner } from '@/lib/store';

export async function GET() {
  await ensureOwner();
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: publicUser(user) });
}
