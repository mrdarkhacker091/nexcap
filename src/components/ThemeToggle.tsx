'use client';
import { useEffect, useState } from 'react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('nxt_theme');
    const isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('nxt_theme', next ? 'dark' : 'light');
  }
  return (
    <button type="button" onClick={toggle} className={`nxt-btn-outline text-xs ${className}`} title="Toggle theme">
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}
