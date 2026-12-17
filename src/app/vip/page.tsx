import Link from 'next/link';
import { Nav } from '@/components/Nav';
export default function VipPage() {
  return (
    <div className="min-h-screen"><Nav />
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="nx-card p-8">
          <h1 className="font-display text-3xl font-bold">Get VIP</h1>
          <div className="mt-6 flex flex-wrap gap-2">
            <a className="nx-btn-primary" href="https://wa.me/2349135690496?text=I%20want%20VIP%20NEXUS%20CAPTCHA" target="_blank">WhatsApp</a>
            <Link className="nx-btn-blue" href="/dashboard">Redeem in dashboard</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
