/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'deep-space': '#0A0B1E',
        'electric-blue': '#00D4FF',
        'magenta-pink': '#FF0080',
        'cyber-purple': '#8B5CF6',
        'neon-orange': '#FF6B00',
        'dark-purple': '#1E1B3C',
        'glow-blue': '#3B82F6',
        'pure-white': '#FFFFFF',
        'cyber-gray': '#B8BCC8',
        'cyber-light': '#E2E8F0',
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'Exo 2', 'Rajdhani', 'system-ui', 'sans-serif'],
      },
      animation: {
        'neon-pulse': 'neonPulse 2s ease-in-out infinite alternate',
        'flow': 'flow 20s linear infinite',
      },
    },
  },
  plugins: [],
};
