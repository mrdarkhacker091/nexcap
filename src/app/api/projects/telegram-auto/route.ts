import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/store';
import JSZip from 'jszip';

/**
 * Inject NXT CAPTCHA keys into an uploaded Telegram bot ZIP.
 * Does not rewrite business logic — adds config helper + patches common env patterns carefully.
 */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file') as File | null;
  const projectId = String(form.get('projectId') || '');
  if (!file) return NextResponse.json({ error: 'Upload a ZIP file of your bot project.' }, { status: 400 });

  const project = db().projects.find((p: any) => p.id === projectId && p.userId === user.id);
  if (!project) return NextResponse.json({ error: 'Project not found. Create the Telegram project first.' }, { status: 404 });

  const origin = String(form.get('apiBase') || '').replace(/\/$/, '');
  const buf = Buffer.from(await file.arrayBuffer());
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(buf);
  } catch {
    return NextResponse.json({ error: 'Invalid ZIP file.' }, { status: 400 });
  }

  const apiBase = origin || 'https://YOUR_NXT_DOMAIN';
  const configJs = `/**
 * NXT CAPTCHA — auto-injected config (do not remove)
 * Project: ${project.name}
 */
module.exports = {
  NXT_PUBLIC_KEY: ${JSON.stringify(project.publicKey)},
  NXT_SECRET_KEY: ${JSON.stringify(project.secretKey)},
  NXT_API_BASE: ${JSON.stringify(apiBase)},
  NXT_CAPTCHA_TYPE: ${JSON.stringify(project.captchaType || 'math')},
};

async function nxtChallenge(type) {
  const res = await fetch(module.exports.NXT_API_BASE + '/api/captcha/challenge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicKey: module.exports.NXT_PUBLIC_KEY, type: type || module.exports.NXT_CAPTCHA_TYPE }),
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

  const configMjs = configJs
    .replace('module.exports = {', 'export const nxtConfig = {')
    .replace(/module\.exports\.NXT_/g, 'nxtConfig.NXT_')
    .replace(
      'module.exports.nxtChallenge = nxtChallenge;\nmodule.exports.nxtVerify = nxtVerify;\n',
      'export { nxtChallenge, nxtVerify };\n'
    );

  // Add helper files without deleting user code
  zip.file('nxt-captcha.config.js', configJs);
  zip.file('nxt-captcha.config.mjs', configMjs);
  zip.file(
    'NXT_CAPTCHA_README.txt',
    `NXT CAPTCHA was added to this bot package.

Files added:
- nxt-captcha.config.js  (CommonJS)
- nxt-captcha.config.mjs (ESM)

Public Key: ${project.publicKey}
API Base: ${apiBase}

Manual usage example:
  const nxt = require('./nxt-captcha.config.js');
  const ch = await nxt.nxtChallenge('math');
  // show ch.question to user
  const result = await nxt.nxtVerify(ch.challengeId, userAnswer);
  if (!result.success) return; // block user

Your original bot files were kept. Only these helper files were added.
`
  );

  // Soft-patch .env / .env.example if present — append keys only
  const envNames = Object.keys(zip.files).filter((n) => /(^|\/)\.env(\.example)?$/.test(n) && !zip.files[n].dir);
  for (const name of envNames) {
    try {
      let text = await zip.files[name].async('string');
      if (!text.includes('NXT_PUBLIC_KEY')) {
        text += `\n\n# NXT CAPTCHA\nNXT_PUBLIC_KEY=${project.publicKey}\nNXT_SECRET_KEY=${project.secretKey}\nNXT_API_BASE=${apiBase}\nNXT_CAPTCHA_TYPE=${project.captchaType || 'math'}\n`;
        zip.file(name, text);
      }
    } catch {}
  }

  const out = await zip.generateAsync({ type: 'nodebuffer' });
  return new NextResponse(out, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="bot-with-nxt-captcha.zip"`,
    },
  });
}
