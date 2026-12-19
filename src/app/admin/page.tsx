'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogoMark, IconPencil, IconSpark } from '@/components/Icons';
import { VerifiedBadge } from '@/components/VerifiedBadge';

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [codes, setCodes] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [codeForm, setCodeForm] = useState({ code: '', days: '30', maxUses: '10' });
  const [notice, setNotice] = useState('');
  const [aiForm, setAiForm] = useState({ name: 'NXT Assistant', bio: '', avatar: '', tagline: '', about: '' });
  const [editAi, setEditAi] = useState(false);

  async function load(search = '') {
    const me = await fetch('/api/auth/me');
    if (!me.ok) return router.push('/login');
    if ((await me.json()).user?.role !== 'ADMIN') return router.push('/dashboard');
    setStats(await (await fetch('/api/admin/stats')).json());
    setUsers((await (await fetch('/api/admin/users?q=' + encodeURIComponent(search))).json()).users || []);
    setMessages((await (await fetch('/api/admin/messages')).json()).messages || []);
    setCodes((await (await fetch('/api/admin/redeem')).json()).codes || []);
    const ai = await fetch('/api/admin-chat?kind=ai');
    if (ai.ok) {
      const aij = await ai.json();
      if (aij.aiProfile) {
        setAiForm({
          name: aij.aiProfile.name || '',
          bio: aij.aiProfile.bio || '',
          avatar: aij.aiProfile.avatar || '',
          tagline: aij.aiProfile.tagline || '',
          about: aij.aiProfile.about || '',
        });
      }
    }
  }
  useEffect(() => { load(); }, []);
  if (!stats) {
    return (
      <div className="p-10 text-nxt-mute">Loading admin…</div>
    );
  }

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

        <div className="nxt-card space-y-4 p-5 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold">AI bots</h2>
              <p className="text-xs text-mute">Verified assistant shown to users in chat. Image is delivered to every user profile view.</p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl border border-nxt-line bg-white px-3 py-2 text-xs font-bold text-nxt-blue hover:bg-nxt-sky"
              onClick={() => setEditAi((v) => !v)}
              title={editAi ? 'Close editor' : 'Edit AI profile'}
            >
              <IconPencil className="h-4 w-4" />
              {editAi ? 'Close' : 'Edit'}
            </button>
          </div>

          {!editAi && (
            <div className="flex items-start gap-4 rounded-2xl border border-nxt-line bg-nxt-soft p-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-nxt-blue text-white">
                {aiForm.avatar ? (
                  <img src={aiForm.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><IconSpark className="h-7 w-7" /></div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-bold">
                  {aiForm.name || 'NXT Assistant'}
                  <VerifiedBadge size={14} />
                </div>
                <div className="text-xs text-mute">{aiForm.tagline || 'Your CAPTCHA & account assistant'}</div>
                <p className="mt-2 text-sm text-mute line-clamp-3">{aiForm.about || aiForm.bio || 'No about text yet. Click Edit to add name, image and details.'}</p>
              </div>
            </div>
          )}

          {editAi && (
            <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
              <p className="text-xs text-mute">Edit AI name, image, tagline and about. Users see the image on the full AI profile and next to AI messages.</p>
              <input className="nxt-input" placeholder="AI display name" value={aiForm.name} onChange={(e) => setAiForm({ ...aiForm, name: e.target.value })} />
              <input className="nxt-input" placeholder="Short tagline" value={aiForm.tagline} onChange={(e) => setAiForm({ ...aiForm, tagline: e.target.value })} />
              <textarea className="nxt-input min-h-[72px]" placeholder="Bio (short)" value={aiForm.bio} onChange={(e) => setAiForm({ ...aiForm, bio: e.target.value })} />
              <textarea className="nxt-input min-h-[90px]" placeholder="About (full profile text)" value={aiForm.about} onChange={(e) => setAiForm({ ...aiForm, about: e.target.value })} />
              <div>
                <label className="nxt-label">AI image (shown to users)</label>
                <input type="file" accept="image/*" className="mt-1 block w-full text-sm" onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 500000) return setNotice('Image max ~500KB');
                  const r = new FileReader();
                  r.onload = () => setAiForm((p) => ({ ...p, avatar: String(r.result) }));
                  r.readAsDataURL(f);
                }} />
                {aiForm.avatar && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={aiForm.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
                    <button type="button" className="text-xs font-semibold text-red-600" onClick={() => setAiForm({ ...aiForm, avatar: '' })}>Remove image</button>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="nxt-btn-primary" type="button" onClick={async () => {
                  const res = await fetch('/api/admin-chat', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aiForm) });
                  const data = await res.json();
                  if (!res.ok) return setNotice(data.error || 'Failed');
                  if (data.aiProfile) {
                    setAiForm({
                      name: data.aiProfile.name || '',
                      bio: data.aiProfile.bio || '',
                      avatar: data.aiProfile.avatar || '',
                      tagline: data.aiProfile.tagline || '',
                      about: data.aiProfile.about || '',
                    });
                  }
                  setNotice('AI profile saved — users will see the image and details');
                  setEditAi(false);
                }}>Save AI profile</button>
                <button type="button" className="nxt-btn-outline" onClick={() => setEditAi(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
