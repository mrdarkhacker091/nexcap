import { Nav } from '@/components/Nav';
export default function DocsPage() {
  return (
    <div className="min-h-screen"><Nav />
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="nx-card space-y-4 p-6 text-sm">
          <h1 className="font-display text-2xl font-bold">Documentation</h1>
          <p className="text-nexus-mute">Server-side verification required. Never trust frontend-only success.</p>
          <pre className="overflow-x-auto rounded-xl bg-black/50 p-3 text-xs">{`POST /api/captcha/challenge
{ "publicKey": "pk_xxx", "type": "math" | "logic" | "puzzle" }

POST /api/captcha/verify
{ "challengeId": "ch_xxx", "answer": "12" }`}</pre>
        </div>
      </div>
    </div>
  );
}
