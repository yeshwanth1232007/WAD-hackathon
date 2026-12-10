/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#050d1f', 900: '#0a1633', 800: '#0f2044', 700: '#16294f', 600: '#1e3a5f' },
        emerald: { DEFAULT: '#10b981' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { glass: '0 8px 32px rgba(2,6,23,.12)' },
    },
  },
  plugins: [],
}
