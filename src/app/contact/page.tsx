import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { IconMail } from '@/components/Icons';

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="nxt-card p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-nxt-sky text-nxt-blue">
            <IconMail className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold">Support</h1>
          <p className="mt-2 text-sm text-nxt-mute">For Premium plans, technical help or account issues, email support.</p>
          <a href="mailto:emmytech633@gmail.com" className="mt-6 inline-block text-lg font-bold text-nxt-blue">emmytech633@gmail.com</a>
          <div className="mt-8">
            <Link href="/register" className="nxt-btn-primary">Create account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
