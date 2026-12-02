/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          50: '#f2f6fa',
          100: '#e2ebf4',
          200: '#c7d8ea',
          300: '#9cb9d8',
          400: '#6b94c2',
          500: '#4574ab',
          600: '#2f5a8f',
          700: '#234775',
          800: '#19375c',
          900: '#0f294a',
          950: '#091a30',
        },
        gold: {
          400: '#fbbf24',
          500: '#d97706',
          600: '#b45309',
          700: '#92400e',
        }
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Devanagari"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', '"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'gov': '0 1px 3px 0 rgba(15, 41, 74, 0.06), 0 1px 2px -1px rgba(15, 41, 74, 0.04)',
        'gov-lg': '0 10px 25px -5px rgba(15, 41, 74, 0.08), 0 4px 10px -4px rgba(15, 41, 74, 0.04)',
      }
    },
  },
  plugins: [],
};
