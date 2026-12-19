'use client';

import { useEffect, useRef, useState } from 'react';
import { IconFinger, IconFace, IconCheck, LogoMark } from './Icons';

type Phase = 'choose' | 'scan' | 'success';

/** Rough face presence check: center oval has enough skin-tone + contrast (fallback when FaceDetector missing). */
function sampleFaceInFrame(video: HTMLVideoElement): boolean {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return false;
  const canvas = document.createElement('canvas');
  const cw = 80;
  const ch = 100;
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  // Sample center oval region of the video (mirrored selfie style)
  const sx = w * 0.28;
  const sy = h * 0.12;
  const sw = w * 0.44;
  const sh = h * 0.7;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
  const { data } = ctx.getImageData(0, 0, cw, ch);
  let skin = 0;
  let total = 0;
  let brightnessSum = 0;
  let dark = 0;
  let bright = 0;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      // oval mask
      const nx = (x - cw / 2) / (cw * 0.45);
      const ny = (y - ch / 2) / (ch * 0.48);
      if (nx * nx + ny * ny > 1) continue;
      const i = (y * cw + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const br = (r + g + b) / 3;
      brightnessSum += br;
      total++;
      if (br < 40) dark++;
      if (br > 210) bright++;
      // simple skin-tone heuristic (works for a wide range of tones under normal light)
      const isSkin =
        r > 60 &&
        g > 30 &&
        b > 15 &&
        r > b &&
        r - g < 95 &&
        Math.abs(r - g) < 70 &&
        br > 45 &&
        br < 230;
      if (isSkin) skin++;
    }
  }
  if (total < 80) return false;
  const skinRatio = skin / total;
  const avg = brightnessSum / total;
  const darkRatio = dark / total;
  const brightRatio = bright / total;
  // Face: enough skin-like pixels, not a blank wall, not pure black/white frame
  return skinRatio > 0.18 && avg > 35 && avg < 220 && darkRatio < 0.55 && brightRatio < 0.55;
}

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
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceHint, setFaceHint] = useState('Position your face inside the oval');
  const [processing, setProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const detectRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);
  const faceOkRef = useRef(false);
  const processingRef = useRef(false);
  const stableCountRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (detectRef.current) clearInterval(detectRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Start camera + face loop only after the scan UI (video element) is mounted
  useEffect(() => {
    if (phase !== 'scan' || method !== 'face') return;
    let cancelled = false;
    (async () => {
      try {
        if (!streamRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
        }
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          try {
            await videoRef.current.play();
          } catch {}
          if (!cancelled) startFaceDetectionLoop();
        }
      } catch {
        if (!cancelled) setError('Camera permission is required for face verification.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, method]);

  function stopDetect() {
    if (detectRef.current) {
      clearInterval(detectRef.current);
      detectRef.current = null;
    }
  }

  function stopProgressTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function beginFaceProcessing() {
    if (processingRef.current || !session) return;
    processingRef.current = true;
    setProcessing(true);
    setHolding(true);
    setError('');
    setFaceHint('Face confirmed. Hold still until 100%');
    stopProgressTimer();
    timerRef.current = setInterval(() => {
      // Only advance while face stays in frame
      if (!faceOkRef.current) {
        setFaceHint('Face lost — center your face again');
        return;
      }
      setFaceHint('Hold still… scanning');
      progressRef.current = Math.min(100, progressRef.current + 2 + Math.floor(Math.random() * 3));
      setProgress(progressRef.current);
      if (progressRef.current >= 100) {
        finish();
      }
    }, 110);
  }

  function startFaceDetectionLoop() {
    stopDetect();
    stableCountRef.current = 0;
    faceOkRef.current = false;
    setFaceDetected(false);
    setProcessing(false);
    processingRef.current = false;
    setFaceHint('Position your face inside the oval');

    const FaceDetectorCtor = typeof window !== 'undefined' ? (window as any).FaceDetector : null;
    let detector: any = null;
    if (FaceDetectorCtor) {
      try {
        detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 1 });
      } catch {
        detector = null;
      }
    }

    detectRef.current = setInterval(async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      let found = false;
      if (detector) {
        try {
          const faces = await detector.detect(video);
          found = Array.isArray(faces) && faces.length > 0 && faces.some((f: any) => {
            const box = f.boundingBox;
            if (!box) return true;
            const area = (box.width * box.height) / (video.videoWidth * video.videoHeight || 1);
            return area > 0.04 && area < 0.85;
          });
        } catch {
          found = sampleFaceInFrame(video);
        }
      } else {
        found = sampleFaceInFrame(video);
      }

      if (found) {
        stableCountRef.current += 1;
      } else {
        stableCountRef.current = 0;
        faceOkRef.current = false;
        setFaceDetected(false);
        if (processingRef.current) {
          setFaceHint('Face lost — put your face back in the oval');
        } else {
          setFaceHint('Position your face inside the oval');
        }
        return;
      }

      // Need a few stable frames before confirming face
      if (stableCountRef.current >= 4) {
        faceOkRef.current = true;
        setFaceDetected(true);
        if (!processingRef.current) {
          setFaceHint('Face detected. Hold still…');
          beginFaceProcessing();
        }
      } else {
        setFaceHint('Keep your face centered…');
      }
    }, 180);
  }

  async function pick(m: 'fingerprint' | 'face') {
    setMethod(m);
    setError('');
    setProgress(0);
    progressRef.current = 0;
    setFaceDetected(false);
    setProcessing(false);
    processingRef.current = false;
    faceOkRef.current = false;
    const res = await fetch('/api/verify/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method: m }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Could not start verification');
    setSession(data.verificationId);
    setPhase('scan');
    // Face camera starts in useEffect once the video element is mounted
  }

  function stopScan(reset = true) {
    stopProgressTimer();
    setHolding(false);
    if (reset) {
      progressRef.current = 0;
      setProgress(0);
      processingRef.current = false;
      setProcessing(false);
    }
  }

  function startHold() {
    if (!session || phase !== 'scan') return;
    // Fingerprint: press & hold as before
    if (method === 'fingerprint') {
      setHolding(true);
      setError('');
      stopProgressTimer();
      timerRef.current = setInterval(() => {
        progressRef.current = Math.min(100, progressRef.current + 3 + Math.floor(Math.random() * 3));
        setProgress(progressRef.current);
        if (progressRef.current >= 100) {
          finish();
        }
      }, 120);
      return;
    }
    // Face: only start if face already confirmed
    if (!faceOkRef.current) {
      setError('Put your face clearly in the oval first.');
      return;
    }
    beginFaceProcessing();
  }

  function releaseHold() {
    if (method === 'face') {
      // Face mode is hands-free once face is locked; release does not cancel
      return;
    }
    if (progressRef.current >= 100) return;
    stopScan(true);
    setError('Hold without releasing until scanning is complete.');
  }

  async function finish() {
    stopProgressTimer();
    stopDetect();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setHolding(false);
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
      processingRef.current = false;
      setProcessing(false);
      if (method === 'face' && videoRef.current) {
        // restart detection if still on page
        startFaceDetectionLoop();
      }
      return;
    }
    setPhase('success');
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
          <p className="mt-1 text-center text-sm text-nxt-mute">
            {!faceDetected
              ? 'Put your face clearly inside the oval. Processing starts only when your face is detected.'
              : processing
                ? 'Hold still until the scan reaches 100%.'
                : 'Face found. Hold still…'}
          </p>
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-nxt-line bg-black">
            <video
              ref={videoRef}
              className="aspect-video w-full scale-x-[-1] object-cover"
              muted
              playsInline
              autoPlay
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={`h-40 w-32 rounded-full border-2 transition-colors ${
                  faceDetected ? 'border-green-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]' : 'border-blue-300/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]'
                }`}
                style={{ boxShadow: faceDetected ? '0 0 0 9999px rgba(0,0,0,0.35)' : '0 0 0 9999px rgba(0,0,0,0.4)' }}
              />
            </div>
            <div className="absolute bottom-2 left-0 right-0 text-center">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  faceDetected ? 'bg-green-500 text-white' : 'bg-black/60 text-white'
                }`}
              >
                {faceHint}
              </span>
            </div>
          </div>
          {!faceDetected && (
            <p className="mt-3 text-center text-xs text-mute">
              Camera is on. Move closer so your face fills the oval. Scan will not start until your face is confirmed.
            </p>
          )}
          {faceDetected && processing && (
            <p className="mt-3 text-center text-xs font-semibold text-nxt-blue">
              Hold still — do not move until 100%
            </p>
          )}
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
      <button
        type="button"
        className="nxt-btn-outline mt-4 w-full"
        onClick={() => {
          stopDetect();
          stopProgressTimer();
          streamRef.current?.getTracks().forEach((t) => t.stop());
          onCancel();
        }}
      >
        Cancel
      </button>
    </div>
  );
}
