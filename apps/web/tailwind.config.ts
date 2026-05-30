import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(240 6% 12%)',
        background: 'hsl(240 10% 10%)',
        surface: 'hsl(240 8% 15%)',
        muted: 'hsl(240 8% 28%)',
        inverted: 'hsl(210 40% 96%)',
        text: 'hsl(210 20% 94%)',
      },
      boxShadow: {
        soft: '0 20px 60px rgba(0,0,0,0.18)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
