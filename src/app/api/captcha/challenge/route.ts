import { NextResponse } from 'next/server';
import { randomKey } from '@/lib/crypto';
import { db, writeDb } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json();
  const publicKey = String(body.publicKey || '');
  const type = String(body.type || 'math');
  const project = db().projects.find((p) => p.publicKey === publicKey);
  if (!project) return NextResponse.json({ error: 'Invalid project key.' }, { status: 401 });
  let question = '';
  let answer = '';
  let puzzle = null as any;
  if (type === 'puzzle') {
    const target = 3 + Math.floor(Math.random() * 6);
    question = `Drag the slider to position ${target}.`;
    answer = String(target);
    puzzle = { target, slots: [1, 2, 3, 4, 5, 6, 7, 8, 9] };
  } else if (type === 'logic') {
    question = 'How many sides does a triangle have?';
    answer = '3';
  } else {
    const a = 2 + Math.floor(Math.random() * 10);
    const b = 2 + Math.floor(Math.random() * 10);
    question = `What is ${a} + ${b}?`;
    answer = String(a + b);
  }
  const token = randomKey('ch');
  writeDb((d) => {
    d.challenges.push({
      token,
      type,
      answer,
      used: false,
      expiresAt: Date.now() + 5 * 60 * 1000,
      projectId: project.id,
    });
  });
  return NextResponse.json({ challengeId: token, type, question, puzzle, expiresIn: 300 });
}
