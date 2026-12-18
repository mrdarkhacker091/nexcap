'use client';

import { useEffect, useState } from 'react';
import { LogoMark, IconCheck } from './Icons';

/**
 * reCAPTCHA-style widget for forms.
 * verified=true shows green tick; otherwise shows Pass NXT CAPTCHA button.
 */
export function NxtCaptchaBox({
  verified,
  onStart,
}: {
  verified: boolean;
  onStart: () => void;
}) {
  return (
    <div className="rounded-xl border border-nxt-line bg-nxt-sky/60 p-3">
      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-3">
          <div
            className={`flex h-6 w-6 items-center justify-center rounded border-2 ${
              verified ? 'border-nxt-green bg-nxt-green text-white' : 'border-slate-300 bg-white'
            }`}
          >
            {verified && <IconCheck className="h-4 w-4" />}
          </div>
          <span className="text-sm font-medium text-nxt-text">
            {verified ? 'Verified — NXT CAPTCHA passed' : "I'm not a robot"}
          </span>
        </label>
        <div className="flex flex-col items-end">
          <LogoMark size={28} />
          <span className="mt-0.5 text-[9px] font-bold tracking-wide text-nxt-blue">NXT CAPTCHA</span>
        </div>
      </div>
      {!verified && (
        <button type="button" onClick={onStart} className="nxt-btn-primary mt-3 w-full">
          Pass NXT CAPTCHA →
        </button>
      )}
    </div>
  );
}
