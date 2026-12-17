export function MetalLogo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="m" x1="8" y1="6" x2="56" y2="58">
          <stop stopColor="#f5f5f5" /><stop offset=".4" stopColor="#9ca3af" />
          <stop offset=".7" stopColor="#e5e7eb" /><stop offset="1" stopColor="#6b7280" />
        </linearGradient>
        <linearGradient id="r" x1="20" y1="18" x2="44" y2="46">
          <stop stopColor="#ff4d4d" /><stop offset="1" stopColor="#7f0000" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#m)" stroke="#4b5563" />
      <circle cx="32" cy="32" r="24" fill="#0b0f14" />
      <path d="M32 14L18 20v9c0 8.2 5.2 14 14 15 8.8-1 14-6.8 14-15v-9L32 14z" fill="url(#r)" />
      <path d="M26 32l4 4 8-9" stroke="#e5e7eb" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
