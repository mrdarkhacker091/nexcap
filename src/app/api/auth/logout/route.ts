import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { writeDb } from '@/lib/store';

export async function POST() {
  const token = cookies().get('nexus_session')?.value;
  if (token) writeDb((d) => { d.sessions = d.sessions.filter((s) => s.token !== token); });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('nexus_session', '', { httpOnly: true, path: '/', maxAge: 0 });
  return res;
}
