/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        netflix: {
          red: '#E50914',
          redHover: '#F40612',
          redDark: '#B20710',
          black: '#141414',
          void: '#0B0B0D',
          card: '#18181C',
          elevated: '#202026',
          border: 'rgba(255,255,255,0.08)',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        cinematic: '0 24px 60px -15px rgba(0, 0, 0, 0.75)',
        redGlow: '0 0 30px -5px rgba(229, 9, 20, 0.35)',
      },
    },
  },
  plugins: [],
};
