'use client';

import { useEffect, useRef, useState } from 'react';
import { IconFinger, IconFace, IconCheck, LogoMark } from './Icons';

type Phase = 'choose' | 'scan' | 'success';

export function HumanVerifyFlow({
  onSuccess,
  onCancel,
}: {
  onSuccess: (gateToken: string) => void;
  onCancel: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('choose');
  const [method, setMethod] = useState<'fingerprint' | 'face' | null>(null);
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function pick(m: 'fingerprint' | 'face') {
    setMethod(m);
    setError('');
    setProgress(0);
    progressRef.current = 0;
    const res = await fetch('/api/verify/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method: m }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Could not start verification');
    setSession(data.verificationId);
    setPhase('scan');
    if (m === 'face') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setError('Camera permission is required for face verification.');
      }
    }
  }

  function stopScan(reset = true) {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    if (reset) {
      progressRef.current = 0;
      setProgress(0);
    }
  }

  function startHold() {
    if (!session || phase !== 'scan') return;
    setHolding(true);
    setError('');
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      progressRef.current = Math.min(100, progressRef.current + 3 + Math.floor(Math.random() * 3));
      setProgress(progressRef.current);
      if (progressRef.current >= 100) {
        finish();
      }
    }, 120);
  }

  function releaseHold() {
    if (progressRef.current >= 100) return;
    stopScan(true);
    setError('Hold without releasing until scanning is complete.');
  }

  async function finish() {
    stopScan(false);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    const res = await fetch('/api/verify/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationId: session, method, progress: 100 }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Verification failed');
      setProgress(0);
      progressRef.current = 0;
      return;
    }
    setPhase('success');
    // store token for parent via next click
    (window as any).__NXT_GATE__ = data.gateToken;
  }

  if (phase === 'success') {
    return (
      <div className="nxt-card mx-auto max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-nxt-green">
          <IconCheck className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold text-nxt-text">Capture Successful!</h2>
        <p className="mt-2 text-sm text-nxt-mute">NXT CAPTCHA verified successfully.</p>
        <button
          className="nxt-btn-primary mt-6 w-full"
          onClick={() => onSuccess((window as any).__NXT_GATE__ || '')}
        >
          Next →
        </button>
      </div>
    );
  }

  if (phase === 'choose') {
    return (
      <div className="nxt-card mx-auto max-w-lg p-6">
        <div className="mb-4 flex items-center gap-2">
          <LogoMark size={28} />
          <span className="text-sm font-bold">NXT CAPTCHA</span>
        </div>
        <h1 className="text-xl font-bold">Choose Verification Method</h1>
        <p className="mt-1 text-sm text-nxt-mute">Select how you want to verify</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => pick('fingerprint')}
            className="rounded-2xl border-2 border-nxt-line p-5 text-left transition hover:border-nxt-blue hover:bg-nxt-sky"
          >
            <IconFinger className="text-nxt-blue" />
            <div className="mt-3 font-semibold">Fingerprint Verification</div>
            <p className="mt-1 text-xs text-nxt-mute">Place and hold your finger on the sensor</p>
          </button>
          <button
            type="button"
            onClick={() => pick('face')}
            className="rounded-2xl border-2 border-nxt-line p-5 text-left transition hover:border-nxt-blue hover:bg-nxt-sky"
          >
            <IconFace className="text-nxt-blue" />
            <div className="mt-3 font-semibold">Face Verification</div>
            <p className="mt-1 text-xs text-nxt-mute">Look into your camera for verification</p>
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <button type="button" className="nxt-btn-outline mt-6 w-full" onClick={onCancel}>
          Cancel
        </button>
      </div>
    );
  }

  // scan phase
  return (
    <div className="nxt-card mx-auto max-w-md p-6">
      <div className="mb-4 flex items-center gap-2">
        <LogoMark size={28} />
        <span className="text-sm font-bold">NXT CAPTCHA</span>
      </div>
      {method === 'fingerprint' ? (
        <>
          <div className="mb-2 flex justify-center text-nxt-blue">
            <div className="rounded-full bg-nxt-sky p-4">
              <IconFinger className="h-12 w-12" />
            </div>
          </div>
          <h2 className="text-center text-lg font-bold">Hold Your Finger</h2>
          <p className="mt-1 text-center text-sm text-nxt-mute">
            Keep your finger on the sensor until scanning is complete. Do not release it.
          </p>
          <div
            className={`mx-auto mt-6 flex h-40 w-32 cursor-pointer select-none items-center justify-center rounded-[42%] border-2 ${
              holding ? 'border-nxt-blue bg-blue-50 shadow-soft' : 'border-slate-300 bg-slate-50'
            }`}
            onMouseDown={startHold}
            onMouseUp={releaseHold}
            onMouseLeave={() => holding && releaseHold()}
            onTouchStart={(e) => {
              e.preventDefault();
              startHold();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              releaseHold();
            }}
          >
            <span className="text-xs font-semibold text-nxt-mute">{holding ? 'Scanning…' : 'Press & hold'}</span>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-center text-lg font-bold">Face Verification</h2>
          <p className="mt-1 text-center text-sm text-nxt-mute">Center your face, then press and hold the button below.</p>
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-nxt-line bg-black">
            <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-36 w-28 rounded-full border-2 border-blue-300/90" />
            </div>
          </div>
          <button
            type="button"
            className="nxt-btn-primary mt-4 w-full"
            onMouseDown={startHold}
            onMouseUp={releaseHold}
            onMouseLeave={() => holding && releaseHold()}
            onTouchStart={(e) => {
              e.preventDefault();
              startHold();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              releaseHold();
            }}
          >
            {holding ? 'Hold…' : 'Press & hold to scan'}
          </button>
        </>
      )}

      <div className="mt-5">
        <div className="mb-1 flex justify-between text-xs font-medium text-nxt-mute">
          <span>Scan progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-nxt-blue to-cyan-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      <button type="button" className="nxt-btn-outline mt-4 w-full" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}
