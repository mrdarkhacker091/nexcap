'use client';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogoMark, IconFolder, IconUser, IconChat, IconCard, IconShield, IconSpark, IconHome } from '@/components/Icons';
import { BottomNav } from '@/components/BottomNav';

function DashInner() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get('tab') || 'home';
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [keys, setKeys] = useState<any>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<'WEBSITE' | 'TELEGRAM' | ''>('');
  const [captchaType, setCaptchaType] = useState('math');
  const [websiteName, setWebsiteName] = useState('');
  const [domain, setDomain] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [botUsername, setBotUsername] = useState('');
  const [setupMode, setSetupMode] = useState<'manual' | 'automated'>('manual');
  const [createdProject, setCreatedProject] = useState<any>(null);
  const [howTo, setHowTo] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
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

  if (!user) return <div className="p-10 text-nxt-mute">Loading dashboard…</div>;

  const services = [
    { t: 'Projects', d: 'Create & manage', href: '/dashboard?tab=projects', icon: IconFolder },
    { t: 'Profile', d: 'Your details', href: '/dashboard?tab=profile', icon: IconUser },
    { t: 'Chat with AI', d: 'Get smart help', href: '/dashboard?tab=chat', icon: IconChat },
    { t: 'Payments', d: 'Upgrade plan', href: '/dashboard?tab=payment', icon: IconCard },
    { t: 'Security', d: 'Keep safe always', href: '/docs', icon: IconShield },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <header className="border-b border-nxt-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <LogoMark size={36} />
            <div>
              <div className="text-sm font-extrabold">NXT CAPTCHA</div>
              <div className="text-xs text-nxt-mute">Secure. Verify. Grow.</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {user.role === 'ADMIN' && <Link href="/admin" className="nxt-btn-outline text-xs">Admin Panel</Link>}
            <button className="nxt-btn-outline text-xs" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/'); }}>Logout</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {notice && <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">{notice}</div>}

        {(tab === 'home' || !tab) && (
          <div className="space-y-6">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-nxt-blue to-blue-500 p-6 text-white shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-blue-100">Welcome back,</div>
                  <div className="text-2xl font-extrabold">{user.name}</div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">
                    {user.plan} plan
                  </div>
                </div>
                <div className="rounded-2xl bg-white/15 p-3"><IconShield className="h-8 w-8" /></div>
              </div>
            </div>
            <div>
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-nxt-mute">Our Services</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {services.map((s) => {
                  const Icon = s.icon;
                  return (
                    <Link key={s.t} href={s.href} className="nxt-card flex flex-col gap-2 p-4 transition hover:border-blue-200 hover:shadow-soft">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-nxt-sky text-nxt-blue"><Icon className="h-5 w-5" /></div>
                      <div className="font-semibold text-sm">{s.t}</div>
                      <div className="text-xs text-nxt-mute">{s.d}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'projects' && (
          <div className="space-y-4">
            <div className="nxt-card p-5">
              <h2 className="text-lg font-bold">Create project</h2>
              <p className="mt-1 text-sm text-nxt-mute">Choose Website or Telegram bot. API keys are generated after you save details.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => { setType('WEBSITE'); setCreatedProject(null); setKeys(null); }}
                  className={`rounded-2xl border-2 p-4 text-left transition ${type==='WEBSITE'?'border-nxt-blue bg-nxt-sky':'border-nxt-line hover:border-blue-200'}`}>
                  <div className="text-sm font-bold text-nxt-blue">Website</div>
                  <p className="mt-1 text-xs text-nxt-mute">Protect signup, login and forms on your site</p>
                </button>
                <button type="button" onClick={() => { setType('TELEGRAM'); setCreatedProject(null); setKeys(null); }}
                  className={`rounded-2xl border-2 p-4 text-left transition ${type==='TELEGRAM'?'border-nxt-blue bg-nxt-sky':'border-nxt-line hover:border-blue-200'}`}>
                  <div className="text-sm font-bold text-nxt-blue">Telegram bot</div>
                  <p className="mt-1 text-xs text-nxt-mute">Verify new users inside your bot</p>
                </button>
              </div>

              {type === 'WEBSITE' && (
                <form className="mt-5 grid gap-3 md:grid-cols-2" onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/projects', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'WEBSITE', name: websiteName, websiteName, domain, siteUrl: siteUrl || domain, captchaType }),
                  });
                  const data = await res.json();
                  if (!res.ok) return setNotice(data.error || 'Failed');
                  setCreatedProject(data.project);
                  setKeys({ publicKey: data.project.publicKey, secretKey: data.project.secretKey });
                  setHowTo(data.howTo);
                  setProjects((await (await fetch('/api/projects')).json()).projects || []);
                  setNotice('Website project created. Save your keys.');
                }}>
                  <input className="nxt-input" placeholder="Website name" required value={websiteName} onChange={(e)=>setWebsiteName(e.target.value)} />
                  <input className="nxt-input" placeholder="Domain (example.com)" required value={domain} onChange={(e)=>setDomain(e.target.value)} />
                  <input className="nxt-input md:col-span-2" placeholder="Full website URL (https://…)" value={siteUrl} onChange={(e)=>setSiteUrl(e.target.value)} />
                  <select className="nxt-input md:col-span-2" value={captchaType} onChange={(e)=>setCaptchaType(e.target.value)}>
                    <option value="math">Math CAPTCHA</option>
                    <option value="logic">Logic CAPTCHA</option>
                    <option value="puzzle">Sliding puzzle</option>
                    <option value="fingerprint">Fingerprint style</option>
                    <option value="face">Face style</option>
                  </select>
                  <button className="nxt-btn-primary md:col-span-2">Generate API keys</button>
                </form>
              )}

              {type === 'TELEGRAM' && (
                <form className="mt-5 space-y-3" onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/projects', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'TELEGRAM', botUsername, name: botUsername, captchaType, setupMode }),
                  });
                  const data = await res.json();
                  if (!res.ok) return setNotice(data.error || 'Failed');
                  setCreatedProject(data.project);
                  setKeys({ publicKey: data.project.publicKey, secretKey: data.project.secretKey });
                  setHowTo(data.howTo);
                  setProjects((await (await fetch('/api/projects')).json()).projects || []);
                  setNotice('Telegram bot project created.');
                }}>
                  <input className="nxt-input" placeholder="Bot username or t.me link (@MyBot)" required value={botUsername} onChange={(e)=>setBotUsername(e.target.value)} />
                  <select className="nxt-input" value={captchaType} onChange={(e)=>setCaptchaType(e.target.value)}>
                    <option value="math">Math CAPTCHA</option>
                    <option value="logic">Logic CAPTCHA</option>
                    <option value="puzzle">Sliding puzzle</option>
                  </select>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button type="button" onClick={()=>setSetupMode('manual')}
                      className={`rounded-xl border-2 px-3 py-3 text-left text-sm ${setupMode==='manual'?'border-nxt-blue bg-nxt-sky':'border-nxt-line'}`}>
                      <div className="font-bold">Manual setup</div>
                      <div className="text-xs text-nxt-mute">Copy keys and integrate yourself</div>
                    </button>
                    <button type="button" onClick={()=>setSetupMode('automated')}
                      className={`rounded-xl border-2 px-3 py-3 text-left text-sm ${setupMode==='automated'?'border-nxt-blue bg-nxt-sky':'border-nxt-line'}`}>
                      <div className="font-bold">Automated setup</div>
                      <div className="text-xs text-nxt-mute">Upload bot ZIP — we inject keys</div>
                    </button>
                  </div>
                  <button className="nxt-btn-primary w-full">Generate API keys</button>
                </form>
              )}
            </div>

            {keys && createdProject && (
              <div className="nxt-card space-y-3 p-5">
                <h3 className="font-bold">Your API credentials</h3>
                <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{`Public Key: ${keys.publicKey}
Secret Key: ${keys.secretKey}
API URL: ${typeof window !== 'undefined' ? window.location.origin : ''}
Challenge: POST /api/captcha/challenge
Verify:    POST /api/captcha/verify
Type: ${createdProject.captchaType || 'math'}`}</pre>

                {createdProject.type === 'TELEGRAM' && howTo?.manual && (
                  <div>
                    <h4 className="text-sm font-bold">How to use (Telegram bot)</h4>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-nxt-mute">
                      {howTo.manual.map((line: string, i: number) => <li key={i}>{line}</li>)}
                    </ol>
                  </div>
                )}
                {createdProject.type === 'WEBSITE' && howTo?.manual && (
                  <div>
                    <h4 className="text-sm font-bold">How to use (Website)</h4>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-nxt-mute">
                      {howTo.manual.map((line: string, i: number) => <li key={i}>{line}</li>)}
                    </ol>
                  </div>
                )}

                {createdProject.type === 'TELEGRAM' && setupMode === 'automated' && (
                  <div className="rounded-xl border border-blue-100 bg-nxt-sky p-4">
                    <h4 className="text-sm font-bold text-nxt-blue">Automated: upload bot ZIP</h4>
                    <p className="mt-1 text-xs text-nxt-mute">We only add NXT CAPTCHA config files and append keys to .env if present. Your other code stays as is.</p>
                    <input type="file" accept=".zip,application/zip" className="mt-3 block w-full text-sm" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file || !createdProject) return;
                      setUploading(true);
                      setNotice('Processing ZIP…');
                      const fd = new FormData();
                      fd.append('file', file);
                      fd.append('projectId', createdProject.id);
                      fd.append('apiBase', window.location.origin);
                      const res = await fetch('/api/projects/telegram-auto', { method: 'POST', body: fd });
                      setUploading(false);
                      if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        setNotice(err.error || 'Upload failed');
                        return;
                      }
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'bot-with-nxt-captcha.zip';
                      a.click();
                      URL.revokeObjectURL(url);
                      setNotice('Updated ZIP ready — download started.');
                    }} />
                    {uploading && <p className="mt-2 text-xs text-nxt-blue">Injecting keys and building ZIP…</p>}
                  </div>
                )}
              </div>
            )}

            <div className="nxt-card divide-y divide-nxt-line">
              {projects.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-4 text-sm">
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-nxt-mute">{p.type} · {p.captchaType || 'math'}{p.domain ? ` · ${p.domain}` : ''}{p.botUsername ? ` · @${p.botUsername}` : ''}</div>
                  </div>
                  <code className="text-xs text-nxt-blue">{String(p.publicKey).slice(0, 14)}…</code>
                </div>
              ))}
              {!projects.length && <div className="p-4 text-sm text-nxt-mute">No projects yet. Choose Website or Telegram bot above.</div>}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="nxt-card space-y-2 p-6">
            <h2 className="text-lg font-bold">Profile</h2>
            <p className="text-sm"><span className="text-nxt-mute">Name:</span> {user.name}</p>
            <p className="text-sm"><span className="text-nxt-mute">Email:</span> {user.email}</p>
            <p className="text-sm"><span className="text-nxt-mute">Phone:</span> {user.phone || '—'}</p>
            <p className="text-sm"><span className="text-nxt-mute">Plan:</span> {user.plan}</p>
          </div>
        )}

        {tab === 'chat' && (
          <div className="nxt-card flex h-[520px] flex-col p-4">
            <div className="mb-3 flex items-center gap-2 border-b border-nxt-line pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-nxt-sky text-nxt-blue"><IconSpark className="h-5 w-5" /></div>
              <div>
                <div className="text-sm font-bold">Chat with AI</div>
                <div className="text-[11px] text-nxt-mute">Product help only · synced across devices</div>
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {chat.map((m) => (
                <div key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'ml-auto bg-nxt-blue text-white' : 'bg-nxt-sky text-nxt-text'}`}>{m.content}</div>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={async (e) => {
              e.preventDefault();
              if (!input.trim()) return;
              const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: input }) });
              const data = await res.json();
              if (res.ok) { setChat(data.messages || []); setInput(''); }
            }}>
              <input className="nxt-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about NXT CAPTCHA…" />
              <button className="nxt-btn-primary">Send</button>
            </form>
          </div>
        )}

        {tab === 'payment' && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="nxt-card p-6">
                <h3 className="text-lg font-bold">Free</h3>
                <ul className="mt-3 space-y-2 text-sm text-nxt-mute">
                  <li>Math, logic & puzzle CAPTCHA</li>
                  <li>Up to 3 projects</li>
                  <li>Basic analytics</li>
                </ul>
              </div>
              <div className="nxt-card border-blue-200 p-6 shadow-soft">
                <h3 className="text-lg font-bold text-nxt-blue">Premium</h3>
                <ul className="mt-3 space-y-2 text-sm text-nxt-mute">
                  <li>All Free features</li>
                  <li>Higher limits & priority support</li>
                  <li>Advanced modules</li>
                </ul>
                <a href="mailto:emmytech633@gmail.com?subject=NXT%20CAPTCHA%20Premium" className="nxt-btn-primary mt-5 inline-flex">Contact support for Premium</a>
              </div>
            </div>
            <form className="nxt-card flex flex-col gap-2 p-5 sm:flex-row" onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch('/api/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
              const data = await res.json();
              setNotice(res.ok ? `Premium activated for ${data.days} days` : data.error);
              if (res.ok) setUser((await (await fetch('/api/auth/me')).json()).user);
            }}>
              <input className="nxt-input" placeholder="Redeem code" value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="nxt-btn-primary">Redeem</button>
            </form>
            <Link href="/docs" className="text-sm font-semibold text-nxt-blue">Read documentation →</Link>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-nxt-mute">Loading…</div>}>
      <DashInner />
    </Suspense>
  );
}
