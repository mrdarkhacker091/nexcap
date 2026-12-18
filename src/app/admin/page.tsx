'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogoMark } from '@/components/Icons';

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
  if (!stats) return <div className="p-10 text-nxt-mute">Loading admin…</div>;

  return (
    <div className="min-h-screen bg-nxt-soft">
      <header className="border-b border-nxt-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3"><LogoMark size={36} /><div><div className="text-sm font-extrabold">NXT CAPTCHA</div><div className="text-xs text-nxt-mute">Admin Dashboard</div></div></div>
          <div className="flex gap-2">
            <Link href="/dashboard" className="nxt-btn-outline text-xs">Dashboard</Link>
            <button className="nxt-btn-outline text-xs" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); }}>Logout</button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {notice && <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">{notice}</div>}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k} className="nxt-card p-4"><div className="text-[11px] uppercase text-nxt-mute">{k}</div><div className="text-2xl font-extrabold tabular-nums">{v as any}</div></div>
          ))}
        </div>
        <div className="nxt-card p-5">
          <div className="mb-3 flex gap-2">
            <input className="nxt-input" placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="nxt-btn-primary" onClick={() => load(q)}>Search</button>
          </div>
          <div className="overflow-x-auto text-sm">
            <table className="w-full min-w-[680px] text-left">
              <thead className="text-xs text-nxt-mute"><tr><th className="py-2">Name</th><th>Email</th><th>Plan</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-nxt-line">
                    <td className="py-2 pr-2">{u.name}</td>
                    <td className="pr-2">{u.email}</td>
                    <td className="pr-2">{u.plan}</td>
                    <td className="pr-2">{u.status}</td>
                    <td className="space-x-1 py-2">
                      <button className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-semibold text-nxt-blue" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, plan: 'VIP', days: 30 }) }); setNotice('Premium gifted'); load(q); }}>Gift Premium</button>
                      <button className="rounded-lg bg-slate-100 px-2 py-1 text-xs" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, plan: 'FREE' }) }); load(q); }}>Remove</button>
                      <button className="rounded-lg bg-red-50 px-2 py-1 text-xs text-red-600" onClick={async () => { await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }) }); load(q); }}>{u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <form className="nxt-card space-y-2 p-5" onSubmit={async (e) => {
            e.preventDefault();
            await fetch('/api/admin/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(codeForm) });
            setNotice('Redeem code created'); setCodeForm({ code: '', days: '30', maxUses: '10' }); load();
          }}>
            <h2 className="font-bold">Create redeem code</h2>
            <input className="nxt-input" placeholder="CODE" value={codeForm.code} onChange={(e) => setCodeForm({ ...codeForm, code: e.target.value })} required />
            <div className="grid grid-cols-2 gap-2">
              <input className="nxt-input" value={codeForm.days} onChange={(e) => setCodeForm({ ...codeForm, days: e.target.value })} />
              <input className="nxt-input" value={codeForm.maxUses} onChange={(e) => setCodeForm({ ...codeForm, maxUses: e.target.value })} />
            </div>
            <button className="nxt-btn-primary">Create</button>
            <div className="text-xs text-nxt-mute">{codes.map((c: any) => `${c.code} (${c.usedCount}/${c.maxUses})`).join(' · ')}</div>
          </form>
          <div className="nxt-card max-h-[400px] space-y-2 overflow-y-auto p-5">
            <h2 className="font-bold">Support inbox</h2>
            {messages.map((m: any) => (
              <div key={m.id} className="rounded-xl border border-nxt-line p-3 text-sm">
                <div className="text-xs text-nxt-mute">{m.user?.name} · {m.user?.email}</div>
                <div className="font-semibold">{m.subject}</div>
                <p className="text-nxt-mute">{m.body}</p>
              </div>
            ))}
            {!messages.length && <p className="text-sm text-nxt-mute">No messages yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
