/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px rgb(0 0 0 / 0.06)',
        'soft-lg': '0 8px 24px rgb(0 0 0 / 0.08)',
      },
    },
  },
  plugins: [],
};
