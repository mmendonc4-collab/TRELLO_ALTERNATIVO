/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#070B14',
          900: '#0B1120',
          850: '#0F172A',
          800: '#162033',
          750: '#1E293B',
        },
        cobalt: {
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(2, 6, 23, 0.55), 0 0 0 1px rgba(148, 163, 184, 0.08)',
        'card-hover': '0 10px 26px -6px rgba(2, 6, 23, 0.75), 0 0 0 1px rgba(59, 130, 246, 0.35)',
        modal: '0 25px 60px -12px rgba(2, 6, 23, 0.85), 0 0 0 1px rgba(148, 163, 184, 0.14)',
      },
    },
  },
  plugins: [],
};
