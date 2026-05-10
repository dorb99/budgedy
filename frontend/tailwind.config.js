/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Heebo', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0eefe',
          200: '#bbdcfd',
          300: '#7ec0fb',
          400: '#3a9ff7',
          500: '#1684e8',
          600: '#0a68c6',
          700: '#0a52a0',
          800: '#0e4684',
          900: '#123c6e',
        },
      },
    },
  },
  plugins: [],
};
