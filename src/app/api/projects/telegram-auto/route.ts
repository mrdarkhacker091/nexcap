// @ts-nocheck
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/store';
import JSZip from 'jszip';

export const runtime = 'nodejs';

/**
 * Inject NXT CAPTCHA keys into an uploaded Telegram bot ZIP.
 * Adds helper files only — does not rewrite the user's bot logic.
 */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  const projectId = String(form.get('projectId') || '');
  const origin = String(form.get('apiBase') || '').replace(/\/$/, '');

  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'Upload a ZIP file of your bot project.' }, { status: 400 });
  }

  const project = db().projects.find((p: any) => p.id === projectId && p.userId === user.id);
  if (!project) {
    return NextResponse.json({ error: 'Project not found. Create the Telegram project first.' }, { status: 404 });
  }

  const arrayBuffer = await file.arrayBuffer();
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(arrayBuffer);
  } catch {
    return NextResponse.json({ error: 'Invalid ZIP file.' }, { status: 400 });
  }

  const apiBase = origin || 'https://YOUR_NXT_DOMAIN';
  const publicKey = String(project.publicKey);
  const secretKey = String(project.secretKey);
  const captchaType = String(project.captchaType || 'math');
  const projectName = String(project.name || 'bot');

  const configJs = `/**
 * NXT CAPTCHA — auto-injected config (do not remove)
 * Project: ${projectName}
 */
module.exports = {
  NXT_PUBLIC_KEY: ${JSON.stringify(publicKey)},
  NXT_SECRET_KEY: ${JSON.stringify(secretKey)},
  NXT_API_BASE: ${JSON.stringify(apiBase)},
  NXT_CAPTCHA_TYPE: ${JSON.stringify(captchaType)},
};

async function nxtChallenge(type) {
  const res = await fetch(module.exports.NXT_API_BASE + '/api/captcha/challenge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      publicKey: module.exports.NXT_PUBLIC_KEY,
      type: type || module.exports.NXT_CAPTCHA_TYPE,
    }),
  });
  return res.json();
}

async function nxtVerify(challengeId, answer) {
  const res = await fetch(module.exports.NXT_API_BASE + '/api/captcha/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ challengeId, answer }),
  });
  return res.json();
}

module.exports.nxtChallenge = nxtChallenge;
module.exports.nxtVerify = nxtVerify;
`;

  zip.file('nxt-captcha.config.js', configJs);
  zip.file(
    'NXT_CAPTCHA_README.txt',
    `NXT CAPTCHA was added to this bot package.

Files added:
- nxt-captcha.config.js

Public Key: ${publicKey}
API Base: ${apiBase}

Example:
  const nxt = require('./nxt-captcha.config.js');
  const ch = await nxt.nxtChallenge('math');
  const result = await nxt.nxtVerify(ch.challengeId, userAnswer);
  if (!result.success) return;

Your original bot files were kept.
`
  );

  const envNames = Object.keys(zip.files).filter(
    (n) => /(^|\/)\.env(\.example)?$/.test(n) && !zip.files[n].dir
  );
  for (const name of envNames) {
    try {
      let text = await zip.files[name].async('string');
      if (!text.includes('NXT_PUBLIC_KEY')) {
        text +=
          '\n\n# NXT CAPTCHA\n' +
          'NXT_PUBLIC_KEY=' +
          publicKey +
          '\nNXT_SECRET_KEY=' +
          secretKey +
          '\nNXT_API_BASE=' +
          apiBase +
          '\nNXT_CAPTCHA_TYPE=' +
          captchaType +
          '\n';
        zip.file(name, text);
      }
    } catch {
      // skip unreadable entries
    }
  }

  // arraybuffer is a valid BodyInit for Response / NextResponse under strict TS
  const ab = await zip.generateAsync({ type: 'arraybuffer' });
  return new NextResponse(ab as any, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="bot-with-nxt-captcha.zip"',
      'Cache-Control': 'no-store',
    },
  });
}
