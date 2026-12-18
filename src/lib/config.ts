/** App config — no .env required */
export const CONFIG = {
  appName: 'NXT CAPTCHA',
  jwtSecret: 'nxt-captcha-secure-jwt-key-2026-prod',
  citronUrl: 'https://nhlrpjlhgzbkhnvstshf.supabase.co/functions/v1/api-chat',
  citronKey: 'evilgpt_Q65JGCQkHoIX-P24gQIQqFu2q3MydDHJtKq58WfS',
  citronModel: 'evilgpt-latest',
  // Public support email (shown on contact / pricing)
  supportEmail: 'emmytech633@gmail.com',
  // Gmail account used only to SEND OTP codes (not the support contact)
  mailUser: 'noicsatty@gmail.com',
  // Gmail App Password (16 characters) — NOT the normal Gmail login password
  mailAppPassword: 'vypclqbnaeyenzxg',
  adminEmail: 'emmytech633@gmail.com',
  adminPassword: 'NxtAdmin2026!',
  otpTtlMs: 10 * 60 * 1000,
};
