/** @type {import('tailwindcss').Config} */
// Only Tailwind's base reset (preflight) is used; the design lives in src/index.css.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
