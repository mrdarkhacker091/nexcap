'use client';
import { useEffect, useRef, useState } from 'react';

export function HumanGate({ onVerified }: { onVerified: (t: string) => void }) {
  const [method, setMethod] = useState<'face' | 'fingerprint'>('face');
  const [progress, setProgress] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  async function begin() {
    setError('');
    setDone(false);
    setProgress(0);
    const res = await fetch('/api/verify/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Failed');
    if (method === 'face') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setError('Camera permission needed for face verification.');
      }
    }
    setScanning(true);
    let p = 0;
    const timer = setInterval(async () => {
      p += 5 + Math.floor(Math.random() * 4);
      if (p >= 100) {
        p = 100;
        clearInterval(timer);
        setProgress(100);
        const fin = await fetch('/api/verify/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ verificationId: data.verificationId, method, progress: 100 }),
        });
        const out = await fin.json();
        setScanning(false);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        if (!out.success) return setError(out.error || 'Failed');
        setDone(true);
        onVerified(out.gateToken);
      } else setProgress(p);
    }, 160);
  }

  return (
    <div className="nx-card space-y-4 p-5">
      <div className="font-semibold">Human verification required</div>
      <p className="text-xs text-nexus-mute">Face or fingerprint scan to 100%, then click Next.</p>
      <div className="flex gap-2">
        <button type="button" className={method === 'face' ? 'nx-btn-primary' : 'nx-btn-ghost'} onClick={() => setMethod('face')} disabled={scanning}>Face</button>
        <button type="button" className={method === 'fingerprint' ? 'nx-btn-primary' : 'nx-btn-ghost'} onClick={() => setMethod('fingerprint')} disabled={scanning}>Fingerprint</button>
      </div>
      {method === 'face' && (
        <div className="relative overflow-hidden rounded-2xl border border-nexus-border bg-black">
          <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-40 w-32 rounded-full border-2 border-blue-400/80" />
          </div>
        </div>
      )}
      {method === 'fingerprint' && (
        <div className="flex flex-col items-center rounded-2xl border border-nexus-border bg-black/40 p-8">
          <div className={`flex h-36 w-28 items-center justify-center rounded-[40%] border-2 ${scanning ? 'border-green-400' : 'border-slate-500'}`}>
            <span className="text-xs text-nexus-mute">FINGER PAD</span>
          </div>
        </div>
      )}
      <div>
        <div className="mb-1 flex justify-between text-xs text-nexus-mute"><span>Scan</span><span>{progress}%</span></div>
        <div className="h-2 rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-red-600 to-green-500" style={{ width: `${progress}%` }} /></div>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {done && <p className="text-sm text-green-400">Verified. Click Next.</p>}
      <button type="button" className="nx-btn-blue w-full" onClick={begin} disabled={scanning || done}>
        {scanning ? 'Scanning...' : done ? 'Verified' : 'Start verification'}
      </button>
    </div>
  );
}
