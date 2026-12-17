import Link from 'next/link';
import { Nav } from '@/components/Nav';
export default function ContactPage() {
  return (
    <div className="min-h-screen"><Nav />
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="nx-card space-y-4 p-8">
          <h1 className="font-display text-3xl font-bold">Contact Owner</h1>
          <p className="text-nexus-mute">LORD SATANUS — VIP and support</p>
          <a className="block text-nexus-blue" href="mailto:emmytech633@gmail.com">emmytech633@gmail.com</a>
          <a className="block text-green-400" href="https://wa.me/2349135690496" target="_blank">WhatsApp +2349135690496</a>
          <a className="block text-nexus-blue" href="https://t.me/LordSatanus" target="_blank">Telegram @LordSatanus</a>
          <Link href="/register" className="nx-btn-primary inline-flex">Create account</Link>
        </div>
      </div>
    </div>
  );
}
