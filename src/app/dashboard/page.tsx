'use client';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogoMark, IconFolder, IconUser, IconChat, IconCard, IconShield, IconSpark, IconHome } from '@/components/Icons';
import { BottomNav } from '@/components/BottomNav';
import { ThemeToggle } from '@/components/ThemeToggle';
import { VerifiedBadge } from '@/components/VerifiedBadge';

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
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', bio: '', avatar: '' });
  const [adminInput, setAdminInput] = useState('');
  const [adminMsgs, setAdminMsgs] = useState<any[]>([]);
  const [chatKind, setChatKind] = useState<'ai' | 'admin'>('ai');
  const [showAiProfile, setShowAiProfile] = useState(false);
  const [aiProfile, setAiProfile] = useState<any>({ name: 'NXT Assistant', bio: '', avatar: '', verified: true, tagline: '', about: '' });
  const [unreadTotal, setUnreadTotal] = useState(0);

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me');
      if (!me.ok) return router.push('/login');
      const u = (await me.json()).user;
      setUser(u);
      setProfileForm({ name: u.name || '', phone: u.phone || '', bio: u.bio || '', avatar: u.avatar || '' });
      setUnreadTotal((u.unreadAdmin || 0) + (u.unreadAi || 0));
      setProjects((await (await fetch('/api/projects')).json()).projects || []);
      const c = await fetch('/api/chat');
      if (c.ok) setChat((await c.json()).messages || []);
      const ac = await fetch('/api/admin-chat?kind=admin');
      if (ac.ok) {
        const aj = await ac.json();
        setAdminMsgs(aj.messages || []);
        if (aj.aiProfile) setAiProfile(aj.aiProfile);
      }
      const ai = await fetch('/api/admin-chat?kind=ai');
      if (ai.ok) {
        const aij = await ai.json();
        setChat(aij.messages || []);
        if (aij.aiProfile) setAiProfile(aij.aiProfile);
      }
    })();
  }, [router]);

  if (!user) return <div className="p-10 text-nxt-mute">Loading dashboard…</div>;

  const services = [
    { t: 'Projects', d: 'Create & manage', href: '/dashboard?tab=projects', icon: IconFolder },
    { t: 'Profile', d: 'Your details', href: '/dashboard?tab=profile', icon: IconUser },
    { t: 'Chat with AI', d: 'Get smart help', href: '/dashboard?tab=chat', icon: IconChat },
    { t: 'Payments', d: 'Upgrade plan', href: '/dashboard?tab=payment', icon: IconCard },
    { t: 'Security', d: 'Keep safe always', href: '/dashboard?tab=security', icon: IconShield },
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
            <ThemeToggle />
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
                  <div className="flex items-center gap-2 text-2xl font-extrabold">{user.name}{(user.verified || user.role==='ADMIN' || user.plan==='VIP') && <VerifiedBadge />}</div>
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
                    body: JSON.stringify({ type: 'WEBSITE', name: websiteName, websiteName, domain, siteUrl: siteUrl || domain, captchaType, apiBase: window.location.origin }),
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
                    body: JSON.stringify({ type: 'TELEGRAM', botUsername, name: botUsername, captchaType, setupMode, apiBase: window.location.origin }),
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
              <div id="api-credentials" className="nxt-card space-y-3 p-5">
                <h3 className="font-bold">Your API credentials</h3>
                <div className="space-y-2 text-sm">
                  {[
                    ['API URL', typeof window !== 'undefined' ? window.location.origin : ''],
                    ['Public key', keys.publicKey],
                    ['Secret key', keys.secretKey],
                  ].map(([label, val]) => (
                    <div key={label as string} className="flex items-start gap-2 rounded-xl border border-nxt-line p-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-mute">{label}</div>
                        <code className="break-all text-xs">{val as string}</code>
                      </div>
                      <button type="button" className="nxt-btn-outline text-xs shrink-0" onClick={() => { navigator.clipboard.writeText(String(val)); setNotice(String(label)+' copied'); }}>Copy</button>
                    </div>
                  ))}
                  <p className="text-xs text-mute">Keys stay saved under this project. Open Projects anytime to copy again. A copy was also emailed if mail is configured.</p>
                </div>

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
                <div key={p.id} className="p-4 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-xs text-mute">{p.type} · {p.captchaType || 'math'}{p.domain ? ` · ${p.domain}` : ''}{p.botUsername ? ` · @${p.botUsername}` : ''}</div>
                    </div>
                    <button type="button" className="nxt-btn-outline text-xs" onClick={() => {
                      if (!p.publicKey || !p.secretKey) {
                        setNotice('No API keys found for this project. Create a new one.');
                        return;
                      }
                      setCreatedProject(p);
                      setKeys({ publicKey: p.publicKey, secretKey: p.secretKey });
                      setHowTo(
                        p.type === 'TELEGRAM'
                          ? {
                              manual: [
                                'Add your public key to the bot config.',
                                'Before allowing a new user, POST /api/captcha/challenge with publicKey and type.',
                                'Show the question to the user (math / puzzle).',
                                'POST /api/captcha/verify with challengeId and their answer.',
                                'Only continue if success is true.',
                              ],
                            }
                          : {
                              manual: [
                                'Load the NXT CAPTCHA widget or call the API from your backend.',
                                'POST /api/captcha/challenge with your publicKey.',
                                'Show challenge to the visitor.',
                                'POST /api/captcha/verify on your server with the answer.',
                                'Allow the action only when verificationToken is valid.',
                              ],
                            }
                      );
                      setNotice('Loaded saved API keys for this project');
                      setTimeout(() => {
                        document.getElementById('api-credentials')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 50);
                    }}>View keys</button>
                  </div>
                </div>
              ))}
              {!projects.length && <div className="p-4 text-sm text-mute">No projects yet. Choose Website or Telegram bot above.</div>}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="space-y-4">
            <div className="nxt-card p-6">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-blue-200 bg-nxt-sky">
                  {profileForm.avatar ? <img src={profileForm.avatar} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-nxt-blue">{(user.name||'U')[0]}</div>}
                </div>
                <div>
                  <div className="flex items-center gap-2 text-lg font-bold">{user.name}{(user.verified || user.plan==='VIP' || user.role==='ADMIN') && <VerifiedBadge />}</div>
                  <div className="text-sm text-mute">{user.email}</div>
                  <div className="text-xs text-mute">{user.plan} plan</div>
                </div>
              </div>
              <form className="mt-5 space-y-3" onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profileForm) });
                const data = await res.json();
                if (!res.ok) return setNotice(data.error || 'Update failed');
                setUser(data.user);
                setNotice('Profile updated');
              }}>
                <label className="nxt-label">Profile photo</label>
                <input type="file" accept="image/*" className="block w-full text-sm" onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 500000) return setNotice('Image too large (max ~500KB)');
                  const reader = new FileReader();
                  reader.onload = () => setProfileForm((p) => ({ ...p, avatar: String(reader.result) }));
                  reader.readAsDataURL(f);
                }} />
                <input className="nxt-input" placeholder="Display name" value={profileForm.name} onChange={(e)=>setProfileForm({...profileForm, name:e.target.value})} />
                <input className="nxt-input" placeholder="Phone" value={profileForm.phone} onChange={(e)=>setProfileForm({...profileForm, phone:e.target.value})} />
                <textarea className="nxt-input min-h-[90px]" placeholder="Bio" value={profileForm.bio} onChange={(e)=>setProfileForm({...profileForm, bio:e.target.value})} />
                <button className="nxt-btn-primary">Save profile</button>
              </form>
            </div>
          </div>
        )}

        {tab === 'chat' && (
          <div className="nxt-card flex h-[min(78vh,720px)] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-nxt-line p-3">
              <div className="flex gap-2">
                <button type="button" className={`rounded-lg px-3 py-1.5 text-xs font-bold ${chatKind==='ai'?'bg-nxt-blue text-white':'bg-transparent text-mute'}`} onClick={()=>{ setChatKind('ai'); fetch('/api/admin-chat?kind=ai&read=1').then(r=>r.json()).then(d=>{ setChat(d.messages||[]); if(d.aiProfile) setAiProfile(d.aiProfile); setUser((u:any)=>u?{...u,unreadAi:0}:u); }); }}>AI chat</button>
                <button type="button" className={`rounded-lg px-3 py-1.5 text-xs font-bold ${chatKind==='admin'?'bg-nxt-blue text-white':'bg-transparent text-mute'}`} onClick={()=>{ setChatKind('admin'); fetch('/api/admin-chat?kind=admin&read=1').then(r=>r.json()).then(d=>{ setAdminMsgs(d.messages||[]); setUser((u:any)=>u?{...u,unreadAdmin:0}:u); }); }}>Contact admin</button>
              </div>
              {chatKind==='ai' && (
                <button type="button" className="flex items-center gap-2 text-xs font-semibold text-nxt-blue" onClick={()=>setShowAiProfile(true)}>
                  <span className="h-6 w-6 overflow-hidden rounded-full bg-nxt-blue text-white">
                    {aiProfile?.avatar ? <img src={aiProfile.avatar} className="h-full w-full object-cover" alt="" /> : <span className="flex h-full w-full items-center justify-center"><IconSpark className="h-3.5 w-3.5" /></span>}
                  </span>
                  View AI profile
                </button>
              )}
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {(chatKind==='ai' ? chat : adminMsgs).map((m: any) => {
                const isUser = chatKind==='ai' ? m.role==='user' : m.from==='USER';
                if (chatKind==='ai' && !isUser) {
                  return (
                    <div key={m.id} className="flex max-w-[90%] items-end gap-2">
                      <button type="button" className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-nxt-blue text-white" onClick={()=>setShowAiProfile(true)} title="View AI profile">
                        {aiProfile?.avatar ? <img src={aiProfile.avatar} className="h-full w-full object-cover" alt="" /> : <span className="flex h-full w-full items-center justify-center"><IconSpark className="h-4 w-4" /></span>}
                      </button>
                      <div className="rounded-2xl bg-nxt-sky px-3 py-2 text-sm">{m.content}</div>
                    </div>
                  );
                }
                return (
                  <div key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${isUser ? 'ml-auto bg-nxt-blue text-white' : 'bg-nxt-sky'}`}>{m.content}</div>
                );
              })}
              {!(chatKind==='ai' ? chat : adminMsgs).length && (
                <p className="text-sm text-mute">{chatKind==='ai' ? 'Start a conversation with the assistant.' : 'Message the admin. They will see it in the admin panel.'}</p>
              )}
            </div>
            <form className="flex gap-2 border-t border-nxt-line p-3" onSubmit={async (e) => {
              e.preventDefault();
              const text = chatKind==='ai' ? input : adminInput;
              if (!text.trim()) return;
              const res = await fetch(chatKind==='ai' ? '/api/chat' : '/api/admin-chat', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(chatKind==='ai' ? { content: text } : { content: text, kind: 'admin' }),
              });
              const data = await res.json();
              if (!res.ok) return setNotice(data.error || 'Failed');
              if (chatKind==='ai') { setChat(data.messages||[]); setInput(''); }
              else { setAdminMsgs(data.messages||[]); setAdminInput(''); }
            }}>
              <input className="nxt-input" value={chatKind==='ai'?input:adminInput} onChange={(e)=> chatKind==='ai'?setInput(e.target.value):setAdminInput(e.target.value)} placeholder={chatKind==='ai'?'Message AI…':'Message admin…'} />
              <button className="nxt-btn-primary">Send</button>
            </form>
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-4">
            <div className="nxt-card p-6">
              <h2 className="text-lg font-bold">Security</h2>
              <p className="mt-1 text-sm text-mute">Account protection settings for your NXT CAPTCHA profile.</p>
              <ul className="mt-4 space-y-2 text-sm text-mute">
                <li>• Human verification (NXT CAPTCHA) is required on login and registration.</li>
                <li>• Email verification codes expire after 10 minutes.</li>
                <li>• Security question can be used to reset your password.</li>
                <li>• Premium accounts show a verified badge on the profile.</li>
                <li>• Keep your API secret keys private — never share them publicly.</li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <a className="nxt-btn-outline" href="/forgot-password">Reset password</a>
                <button type="button" className="nxt-btn-primary" onClick={() => window.location.href='/dashboard?tab=profile'}>Edit profile</button>
              </div>
            </div>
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

      {showAiProfile && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={() => setShowAiProfile(false)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative bg-gradient-to-b from-blue-600 to-blue-500 px-6 pb-16 pt-6 text-white">
              <button type="button" className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold" onClick={() => setShowAiProfile(false)}>Close</button>
              <div className="text-center text-xs font-semibold uppercase tracking-wide text-blue-100">AI assistant</div>
            </div>
            <div className="-mt-12 flex flex-col items-center px-6 pb-6">
              <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-nxt-blue text-white shadow-lg">
                {aiProfile?.avatar ? (
                  <img src={aiProfile.avatar} className="h-full w-full object-cover" alt={aiProfile?.name || 'AI'} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><IconSpark className="h-10 w-10" /></div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xl font-extrabold">
                {aiProfile?.name || 'NXT Assistant'}
                {(aiProfile?.verified !== false) && <VerifiedBadge size={18} />}
              </div>
              <div className="mt-1 text-center text-sm text-mute">
                {aiProfile?.tagline || 'Your CAPTCHA & account assistant'}
              </div>
              <div className="mt-4 w-full rounded-2xl border border-nxt-line bg-nxt-soft p-4 text-sm">
                <div className="text-xs font-bold uppercase tracking-wide text-mute">About</div>
                <p className="mt-1">
                  {aiProfile?.about || aiProfile?.bio || 'Official NXT CAPTCHA helper. Helps with verification, projects, API keys and support inside this app.'}
                </p>
              </div>
              {aiProfile?.bio && aiProfile?.about && aiProfile.bio !== aiProfile.about && (
                <div className="mt-3 w-full rounded-2xl border border-nxt-line p-4 text-sm">
                  <div className="text-xs font-bold uppercase tracking-wide text-mute">Bio</div>
                  <p className="mt-1 text-mute">{aiProfile.bio}</p>
                </div>
              )}
              <div className="mt-4 grid w-full grid-cols-2 gap-2 text-center text-xs">
                <div className="rounded-xl border border-nxt-line p-3">
                  <div className="font-bold text-nxt-blue">Verified</div>
                  <div className="text-mute">Official AI</div>
                </div>
                <div className="rounded-xl border border-nxt-line p-3">
                  <div className="font-bold text-nxt-blue">In-app only</div>
                  <div className="text-mute">Projects & keys</div>
                </div>
              </div>
              <button type="button" className="nxt-btn-primary mt-5 w-full" onClick={() => setShowAiProfile(false)}>Back to chat</button>
            </div>
          </div>
        </div>
      )}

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
