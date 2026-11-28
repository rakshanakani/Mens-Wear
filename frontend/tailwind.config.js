/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#fdf8f3',
          100: '#f9ede0',
          500: '#c87d43',
          600: '#b36630',
          700: '#924f25',
          900: '#1c1917',
        },
      },
    },
  },
  plugins: [],
};
