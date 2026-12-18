module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nxt: {
          blue: '#2563eb',
          blue2: '#3b82f6',
          sky: '#eff6ff',
          soft: '#f8fbff',
          card: '#ffffff',
          line: '#e2e8f0',
          text: '#0f172a',
          mute: '#64748b',
          green: '#16a34a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px rgba(37, 99, 235, 0.08)',
        card: '0 4px 24px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
