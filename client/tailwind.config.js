/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        accent: {
          DEFAULT: '#FFD600',
          hover: '#E6C000',
          muted: 'rgba(255, 214, 0, 0.12)',
        },
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#FFD600',
          500: '#FFD600',
          600: '#E6C000',
          700: '#b39500',
          900: '#423500',
        },
      },
    },
  },
  plugins: [],
};
