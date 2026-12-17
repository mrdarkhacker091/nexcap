module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: '#07090d', panel: '#0e131a', card: '#121821', border: '#1e2836',
          red: '#e10600', blue: '#3b82f6', green: '#22c55e', mute: '#94a3b8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
