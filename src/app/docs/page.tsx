import Link from 'next/link';
import { Nav } from '@/components/Nav';

export default function DocsPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
        <div className="nxt-card space-y-4 p-6 md:p-8">
          <h1 className="text-3xl font-extrabold">Documentation</h1>
          <p className="text-nxt-mute leading-relaxed">
            NXT CAPTCHA protects sign-up, login and sensitive actions with server-checked verification.
            Your backend must validate tokens — never trust the browser alone.
          </p>
          <h2 className="text-lg font-bold">1. Create a project</h2>
          <p className="text-sm text-nxt-mute">Open the dashboard, create a Website or Telegram project, and copy the public key and secret key.</p>
          <h2 className="text-lg font-bold">2. Issue a challenge</h2>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{`POST /api/captcha/challenge
Content-Type: application/json

{
  "publicKey": "pk_xxx",
  "type": "math" | "logic" | "puzzle"
}`}</pre>
          <h2 className="text-lg font-bold">3. Verify the answer</h2>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{`POST /api/captcha/verify
Content-Type: application/json

{
  "challengeId": "ch_xxx",
  "answer": "12"
}`}</pre>
          <p className="text-sm text-nxt-mute">On success you receive a short-lived verificationToken. Reject expired, reused or invalid tokens.</p>
          <h2 className="text-lg font-bold">4. Platform gate (account forms)</h2>
          <p className="text-sm text-nxt-mute">
            Register and login use NXT CAPTCHA fingerprint or face flows. Users must complete verification
            before the account action is accepted.
          </p>
          <h2 className="text-lg font-bold">5. Telegram bots</h2>
          <p className="text-sm text-nxt-mute">Use math or sliding-puzzle challenges for new members. Restrict unverified users until verify succeeds.</p>
          <Link href="/register" className="nxt-btn-primary inline-flex">Get API access</Link>
        </div>
      </div>
    </div>
  );
}
