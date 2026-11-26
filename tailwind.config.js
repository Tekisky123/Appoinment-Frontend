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
          50: '#f0f5fa',
          100: '#e1ecf5',
          200: '#c3daec',
          300: '#94bfde',
          400: '#5e9ecc',
          500: '#3981b9',
          600: '#26679e',
          700: '#1e5280',
          800: '#1b456b',
          900: '#0f294a', // Official ZP Navy Blue
          950: '#0a1a30',
        },
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        }
      },
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Noto Sans Devanagari"', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', '"Mukta"', 'sans-serif'],
      },
      boxShadow: {
        'gov': '0 2px 8px -2px rgba(15, 41, 74, 0.08), 0 1px 4px -1px rgba(15, 41, 74, 0.04)',
        'gov-lg': '0 8px 24px -4px rgba(15, 41, 74, 0.12), 0 4px 12px -2px rgba(15, 41, 74, 0.06)',
      }
    },
  },
  plugins: [],
}
