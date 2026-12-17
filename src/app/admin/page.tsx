'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MetalLogo } from '@/components/MetalLogo';

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [codes, setCodes] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [codeForm, setCodeForm] = useState({ code: '', days: '30', maxUses: '10' });
  const [notice, setNotice] = useState('');

  async function load(search = '') {
    const me = await fetch('/api/auth/me');
    if (!me.ok) return router.push('/login');
    if ((await me.json()).user?.role !== 'ADMIN') return router.push('/dashboard');
    setStats(await (await fetch('/api/admin/stats')).json());
    setUsers((await (await fetch('/api/admin/users?q=' + encodeURIComponent(search))).json()).users || []);
    setMessages((await (await fetch('/api/admin/messages')).json()).messages || []);
    setCodes((await (await fetch('/api/admin/redeem')).json()).codes || []);
  }
  useEffect(() => { load(); }, []);

  if (!stats) return <div className="p-10 text-nexus-mute">Loading owner panel...</div>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-nexus-border bg-black">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3"><MetalLogo size={44} /><div><div className="font-display font-bold tracking-widest">NEXUS CAPTCHA</div><div className="text-xs text-nexus-mute">Owner Panel · LORD SATANUS</div></div></div>
          <div className="flex gap-2"><Link href="/dashboard" className="nx-btn-ghost">Dashboard</Link>
            <button className="nx-btn-ghost" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); }}>Logout</button></div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {notice && <div className="nx-card p-3 text-sm">{notice}</div>}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k} className="nx-card p-4"><div className="text-[11px] uppercase text-nexus-mute">{k}</div><div className="text-2xl font-bold">{v as any}</div></div>
          ))}
        </div>
        <div className="nx-card p-5">
          <div className="mb-3 flex gap-2">
            <input className="nx-input" placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="nx-btn-blue" onClick={() => load(q)}>Search</button>
          </div>
          <div className="overflow-x-auto text-sm">
            <table className="w-full min-w-[700px]">
              <thead className="text-xs text-nexus-mute"><tr><th className="py-2 text-left">Name</th><th>Email</th><th>Phone</th><th>Plan</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-nexus-border">
                    <td className="py-2">{u.name}</td><td>{u.email}</td><td>{u.phone || '—'}</td><td>{u.plan}</td><td>{u.status}</td>
                    <td className="space-x-1 py-2">
                      <button className="rounded bg-yellow-500/20 px-2 py-1 text-xs" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, plan: 'VIP', days: 30 }) }); setNotice('VIP gifted'); load(q); }}>Gift VIP</button>
                      <button className="rounded bg-slate-600/40 px-2 py-1 text-xs" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, plan: 'FREE' }) }); load(q); }}>Remove VIP</button>
                      <button className="rounded bg-red-500/20 px-2 py-1 text-xs" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }) }); load(q); }}>{u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <form className="nx-card space-y-2 p-5" onSubmit={async (e) => {
            e.preventDefault();
            await fetch('/api/admin/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: codeForm.code, days: Number(codeForm.days), maxUses: Number(codeForm.maxUses) }) });
            setNotice('Code created'); setCodeForm({ code: '', days: '30', maxUses: '10' }); load();
          }}>
            <h2 className="font-semibold">Create redeem code</h2>
            <input className="nx-input" placeholder="CODE" value={codeForm.code} onChange={(e) => setCodeForm({ ...codeForm, code: e.target.value })} required />
            <div className="grid grid-cols-2 gap-2">
              <input className="nx-input" value={codeForm.days} onChange={(e) => setCodeForm({ ...codeForm, days: e.target.value })} />
              <input className="nx-input" value={codeForm.maxUses} onChange={(e) => setCodeForm({ ...codeForm, maxUses: e.target.value })} />
            </div>
            <button className="nx-btn-primary">Create</button>
            <div className="text-xs text-nexus-mute">{codes.map((c) => `${c.code} ${c.usedCount}/${c.maxUses}`).join(' · ')}</div>
          </form>
          <div className="nx-card max-h-[420px] space-y-2 overflow-y-auto p-5">
            <h2 className="font-semibold">Support inbox</h2>
            {messages.map((m) => (
              <div key={m.id} className="rounded-lg border border-nexus-border p-3 text-sm">
                <div className="text-xs text-nexus-mute">{m.user?.name} · {m.user?.email}</div>
                <div className="font-medium">{m.subject}</div>
                <p className="text-nexus-mute">{m.body}</p>
                {m.adminReply && <p className="text-blue-200">Reply: {m.adminReply}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
