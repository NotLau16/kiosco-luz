import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { cream: '#FFF5F8', blush: '#FFE4EC', bubble: '#F472B6', hot: '#EC4899', berry: '#BE185D', wine: '#3F1D2B' },
    boxShadow: { pink: '0 8px 24px -8px rgba(236,72,153,.35)' },
  } },
  plugins: [],
} satisfies Config;
