import Link from 'next/link';
import { Nav } from '@/components/Nav';
export default function PricingPage() {
  return (
    <div className="min-h-screen"><Nav />
      <div className="mx-auto grid max-w-4xl gap-6 px-4 py-16 md:grid-cols-2">
        <div className="nx-card p-6"><h2 className="text-xl font-bold">Free</h2><p className="mt-2 text-sm text-nexus-mute">Basic CAPTCHA, limited projects, manual integration.</p><Link href="/register" className="nx-btn-ghost mt-6 inline-flex">Start</Link></div>
        <div className="nx-card border-yellow-500/30 p-6"><h2 className="text-xl font-bold text-yellow-300">VIP</h2><p className="mt-2 text-sm text-nexus-mute">Higher limits, priority support, advanced modules.</p><Link href="/contact" className="nx-btn-primary mt-6 inline-flex">Contact owner</Link></div>
      </div>
    </div>
  );
}
