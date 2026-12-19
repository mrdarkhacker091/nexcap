import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db, writeDb, uid } from '@/lib/store';
import { randomKey } from '@/lib/crypto';
import { sendKeysEmail } from '@/lib/mail';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ projects: db().projects.filter((p: any) => p.userId === user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const type = String(body.type || 'WEBSITE').toUpperCase() === 'TELEGRAM' ? 'TELEGRAM' : 'WEBSITE';
  const name = String(body.name || body.websiteName || body.botUsername || 'Project').trim();
  if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

  const count = db().projects.filter((p: any) => p.userId === user.id).length;
  if (user.plan !== 'VIP' && count >= 3) {
    return NextResponse.json({ error: 'Free plan limit reached (3 projects). Upgrade for more.' }, { status: 403 });
  }

  const publicKey = randomKey('pk');
  const secretKey = randomKey('sk');
  const captchaType = String(body.captchaType || (type === 'TELEGRAM' ? 'math' : 'math'));

  const project: any = {
    id: uid('prj'),
    userId: user.id,
    type,
    name,
    publicKey,
    secretKey,
    captchaType,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    setupMode: body.setupMode || 'manual',
  };

  if (type === 'WEBSITE') {
    project.websiteName = String(body.websiteName || name).trim();
    project.domain = String(body.domain || '').trim();
    project.siteUrl = String(body.siteUrl || body.domain || '').trim();
  } else {
    let bot = String(body.botUsername || body.botLink || '').trim();
    bot = bot.replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '').replace(/^@/, '');
    project.botUsername = bot;
    project.botLink = bot ? `https://t.me/${bot}` : '';
  }

  writeDb((d) => d.projects.push(project));

  // best-effort email keys to the account owner
  try {
    const origin = String(body.apiBase || '').replace(/\/$/, '') || 'https://YOUR_NXT_DOMAIN';
    await sendKeysEmail(user.email, {
      name: project.name,
      publicKey,
      secretKey,
      apiBase: origin,
      type: project.type,
    });
  } catch (e) {
    console.error('keys email failed', e);
  }

  return NextResponse.json({
    project,
    apiBase: '', // client fills origin
    howTo:
      type === 'TELEGRAM'
        ? {
            manual: [
              'Add your public key to the bot config.',
              'Before allowing a new user, POST /api/captcha/challenge with publicKey and type.',
              'Show the question to the user (math / puzzle).',
              'POST /api/captcha/verify with challengeId and their answer.',
              'Only continue if success is true.',
            ],
            automated:
              'Upload your bot project ZIP. NXT CAPTCHA injects the API keys and a small helper file, then you download the updated ZIP.',
          }
        : {
            manual: [
              'Load the NXT CAPTCHA widget or call the API from your backend.',
              'POST /api/captcha/challenge with your publicKey.',
              'Show challenge to the visitor.',
              'POST /api/captcha/verify on your server with the answer.',
              'Allow the action only when verificationToken is valid.',
            ],
          },
  });
}
