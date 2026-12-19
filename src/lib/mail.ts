import nodemailer from 'nodemailer';
import { CONFIG } from './config';
import crypto from 'crypto';

function transporter() {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: CONFIG.mailUser,
      pass: CONFIG.mailAppPassword.replace(/\s+/g, ''),
    },
  });
}

export async function sendOtpEmail(to: string, code: string, purpose: string) {
  const isReset = purpose === 'forgot' || purpose === 'reset';
  const subject = isReset
    ? 'Your NXT CAPTCHA password reset code'
    : 'Your NXT CAPTCHA verification code';

  const text = [
    'NXT CAPTCHA',
    '',
    isReset ? 'Your password reset code is:' : 'Your verification code is:',
    code,
    '',
    'This code expires in 10 minutes.',
    'If you did not request this code, you can ignore this email.',
    '',
    `Support: ${CONFIG.supportEmail}`,
  ].join('\n');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:12px;border:1px solid #e6eef8">
        <tr>
          <td style="padding:20px 24px;border-bottom:1px solid #e6eef8">
            <span style="font-weight:700;font-size:16px;color:#1d4ed8">NXT CAPTCHA</span>
          </td>
        </tr>
        <tr>
          <td style="padding:24px">
            <p style="margin:0 0 12px;color:#334155;font-size:15px">Hello,</p>
            <p style="margin:0 0 16px;color:#64748b;font-size:14px">
              ${isReset ? 'Use this code to reset your password:' : 'Use this code to verify your email:'}
            </p>
            <div style="font-size:30px;letter-spacing:6px;font-weight:700;color:#1d4ed8;background:#eff6ff;border-radius:10px;padding:14px;text-align:center">
              ${code}
            </div>
            <p style="margin:16px 0 0;color:#64748b;font-size:13px">This code expires in 10 minutes.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 24px;border-top:1px solid #e6eef8;color:#94a3b8;font-size:12px">
            Support: ${CONFIG.supportEmail}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const msgId = `<${crypto.randomBytes(12).toString('hex')}@nxtcaptcha.app>`;

  return transporter().sendMail({
    from: `"NXT CAPTCHA" <${CONFIG.mailUser}>`,
    to,
    replyTo: CONFIG.supportEmail,
    subject,
    text,
    html,
    messageId: msgId,
    headers: {
      'X-Entity-Ref-ID': crypto.randomBytes(8).toString('hex'),
      'X-Mailer': 'NXT-CAPTCHA',
      'List-Unsubscribe': `<mailto:${CONFIG.supportEmail}?subject=unsubscribe>`,
      Precedence: 'bulk',
    },
  });
}

export async function sendKeysEmail(to: string, payload: { name: string; publicKey: string; secretKey: string; apiBase: string; type: string }) {
  const text = `NXT CAPTCHA API keys\nProject: ${payload.name} (${payload.type})\nAPI URL: ${payload.apiBase}\nPublic key: ${payload.publicKey}\nSecret key: ${payload.secretKey}\nSupport: ${CONFIG.supportEmail}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:20px">
  <h2 style="color:#1d4ed8">NXT CAPTCHA — API keys</h2>
  <p>Project: <strong>${payload.name}</strong> (${payload.type})</p>
  <p><b>API URL</b><br/><code>${payload.apiBase}</code></p>
  <p><b>Public key</b><br/><code>${payload.publicKey}</code></p>
  <p><b>Secret key</b><br/><code>${payload.secretKey}</code></p>
  <p style="color:#64748b;font-size:12px">Support: ${CONFIG.supportEmail}</p>
</div>`;

  await transporter().sendMail({
    from: `"NXT CAPTCHA" <${CONFIG.mailUser}>`,
    to,
    replyTo: CONFIG.supportEmail,
    subject: `Your NXT CAPTCHA API keys — ${payload.name}`,
    text,
    html,
  });
}
