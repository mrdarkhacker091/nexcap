'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MetalLogo } from '@/components/MetalLogo';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('overview');
  const [projects, setProjects] = useState<any[]>([]);
  const [keys, setKeys] = useState<any>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('WEBSITE');
  const [notice, setNotice] = useState('');
  const [chat, setChat] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me');
      if (!me.ok) return router.push('/login');
      setUser((await me.json()).user);
      setProjects((await (await fetch('/api/projects')).json()).projects || []);
      const c = await fetch('/api/chat');
      if (c.ok) setChat((await c.json()).messages || []);
    })();
  }, [router]);

  if (!user) return <div className="p-10 text-nexus-mute">Loading...</div>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-nexus-border bg-nexus-panel">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3"><MetalLogo size={40} /><div><div className="font-display text-sm font-bold">NEXUS CAPTCHA</div><div className="text-xs text-nexus-mute">Welcome, {user.name}</div></div></div>
          <div className="flex gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-2 py-1">{user.plan}</span>
            {user.role === 'ADMIN' && <Link className="nx-btn-ghost" href="/admin">Admin</Link>}
            <button className="nx-btn-ghost" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); }}>Logout</button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[200px_1fr]">
        <aside className="nx-card h-fit space-y-1 p-3 text-sm">
          {['overview','projects','chat','vip'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`block w-full rounded-lg px-3 py-2 text-left capitalize ${tab===t?'bg-red-600/20':'text-nexus-mute'}`}>{t}</button>
          ))}
          <Link href="/docs" className="block px-3 py-2 text-nexus-mute">Docs</Link>
          <Link href="/contact" className="block px-3 py-2 text-nexus-mute">Contact</Link>
        </aside>
        <main className="space-y-4">
          {notice && <div className="nx-card p-3 text-sm text-blue-200">{notice}</div>}
          {tab === 'overview' && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="nx-card p-4"><div className="text-xs text-nexus-mute">Projects</div><div className="text-2xl font-bold">{projects.length}</div></div>
              <div className="nx-card p-4"><div className="text-xs text-nexus-mute">Plan</div><div className="text-2xl font-bold">{user.plan}</div></div>
              <div className="nx-card p-4"><div className="text-xs text-nexus-mute">Status</div><div className="text-2xl font-bold text-green-400">Active</div></div>
            </div>
          )}
          {tab === 'projects' && (
            <div className="space-y-4">
              <form className="nx-card grid gap-3 p-5 md:grid-cols-2" onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, type }) });
                const data = await res.json();
                if (!res.ok) return setNotice(data.error);
                setKeys({ publicKey: data.project.publicKey, secretKey: data.project.secretKey });
                setProjects((await (await fetch('/api/projects')).json()).projects || []);
                setNotice('Project created');
              }}>
                <select className="nx-input" value={type} onChange={(e) => setType(e.target.value)}><option value="WEBSITE">Website</option><option value="TELEGRAM">Telegram</option></select>
                <input className="nx-input" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} required />
                <button className="nx-btn-primary md:col-span-2">Create & generate API keys</button>
              </form>
              {keys && <pre className="nx-card overflow-x-auto p-4 text-xs">Public: {keys.publicKey}{'\n'}Secret: {keys.secretKey}{'\n'}POST /api/captcha/challenge{'\n'}POST /api/captcha/verify</pre>}
              <div className="nx-card divide-y divide-nexus-border">
                {projects.map((p) => (
                  <div key={p.id} className="flex justify-between p-4 text-sm"><span>{p.name} · {p.type}</span><span className="text-nexus-mute">{p.publicKey.slice(0,16)}...</span></div>
                ))}
              </div>
            </div>
          )}
          {tab === 'chat' && (
            <div className="nx-card flex h-[480px] flex-col p-4">
              <div className="flex-1 space-y-2 overflow-y-auto">
                {chat.map((m) => (
                  <div key={m.id} className={`rounded-lg p-2 text-sm ${m.role==='user'?'ml-8 bg-blue-500/15':'mr-8 bg-white/5'}`}>{m.content}</div>
                ))}
              </div>
              <form className="mt-3 flex gap-2" onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: input }) });
                const data = await res.json();
                if (res.ok) { setChat(data.messages || []); setInput(''); }
              }}>
                <input className="nx-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about the app..." />
                <button className="nx-btn-primary">Send</button>
              </form>
            </div>
          )}
          {tab === 'vip' && (
            <div className="space-y-4">
              <div className="nx-card p-5 text-sm">
                <p>Contact owner for VIP or redeem a code.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a className="nx-btn-primary" href="https://wa.me/2349135690496" target="_blank">WhatsApp</a>
                  <a className="nx-btn-ghost" href="mailto:emmytech633@gmail.com">Email</a>
                </div>
              </div>
              <form className="nx-card flex gap-2 p-4" onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
                const data = await res.json();
                setNotice(res.ok ? `VIP ${data.days} days` : data.error);
                if (res.ok) setUser((await (await fetch('/api/auth/me')).json()).user);
              }}>
                <input className="nx-input" placeholder="Redeem code" value={code} onChange={(e) => setCode(e.target.value)} />
                <button className="nx-btn-primary">Redeem</button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
