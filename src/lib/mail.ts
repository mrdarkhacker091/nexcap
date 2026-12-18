import nodemailer from 'nodemailer';
import { CONFIG } from './config';

/** Sends OTP using Gmail SMTP + App Password (not normal Gmail password). */
export async function sendOtpEmail(to: string, code: string, purpose: string) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: CONFIG.mailUser,
      pass: CONFIG.mailAppPassword.replace(/\s+/g, ''),
    },
  });

  const isReset = purpose === 'forgot' || purpose === 'reset';
  const subject = isReset
    ? 'NXT CAPTCHA — Password reset code'
    : 'NXT CAPTCHA — Your verification code';

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f0f7ff;font-family:Inter,Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f7ff;padding:32px 12px">
    <tr><td align="center">
      <table width="100%" style="max-width:480px;background:#ffffff;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden">
        <tr>
          <td style="background:linear-gradient(135deg,#2563eb,#3b82f6);padding:20px 24px;text-align:center">
            <div style="display:inline-block;background:#fff;color:#2563eb;font-weight:800;font-size:14px;padding:8px 14px;border-radius:10px;letter-spacing:0.5px">NXT CAPTCHA</div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 24px">
            <h1 style="margin:0 0 8px;font-size:20px;color:#0f172a">Hello,</h1>
            <p style="margin:0 0 16px;color:#64748b;font-size:14px;line-height:1.5">
              ${isReset ? 'Use this code to reset your password:' : 'Your email verification code is:'}
            </p>
            <div style="font-size:32px;letter-spacing:8px;font-weight:800;color:#2563eb;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px;text-align:center;margin:0 0 16px">${code}</div>
            <p style="margin:0;color:#64748b;font-size:13px">This code expires in <strong>10 minutes</strong>.</p>
            <p style="margin:12px 0 0;color:#94a3b8;font-size:12px">If you did not request this code, you can ignore this email.</p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center">
            <p style="margin:0;color:#94a3b8;font-size:11px">NXT CAPTCHA · Secure human verification</p>
            <p style="margin:6px 0 0;color:#94a3b8;font-size:11px">Support: ${CONFIG.supportEmail}</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"NXT CAPTCHA" <${CONFIG.mailUser}>`,
    to,
    subject,
    html,
    text: `Your NXT CAPTCHA code is ${code}. It expires in 10 minutes. Support: ${CONFIG.supportEmail}`,
  });
}
