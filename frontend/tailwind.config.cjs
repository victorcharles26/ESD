/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#020617',
        surface: '#0B1120',
        border: 'rgba(148,163,184,0.2)',
        primary: '#6366F1',
        accent: '#06B6D4'
      }
    }
  },
  plugins: []
};

