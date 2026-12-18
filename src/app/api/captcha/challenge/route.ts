import { NextResponse } from 'next/server';
import { randomKey } from '@/lib/crypto';
import { db, writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json();
  const publicKey = String(body.publicKey || '');
  const type = String(body.type || 'math');
  const project = db().projects.find((p: any) => p.publicKey === publicKey);
  if (!project) return NextResponse.json({ error: 'Invalid project key.' }, { status: 401 });
  let question = '', answer = '', puzzle: any = null;
  if (type === 'puzzle') {
    const target = 3 + Math.floor(Math.random() * 6);
    question = `Slide to position ${target}`; answer = String(target); puzzle = { target };
  } else if (type === 'logic') {
    question = 'How many sides does a triangle have?'; answer = '3';
  } else {
    const a = 3 + Math.floor(Math.random() * 9), b = 2 + Math.floor(Math.random() * 9);
    question = `What is ${a} + ${b}?`; answer = String(a + b);
  }
  const token = randomKey('ch');
  writeDb((d) => d.challenges.push({ token, type, answer, used: false, expiresAt: Date.now() + 300000, projectId: project.id }));
  return NextResponse.json({ challengeId: token, type, question, puzzle, expiresIn: 300 });
}
