/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#0052cc', hover: '#0065ff' },
        surface: '#f1f2f4',
      },
    },
  },
  plugins: [],
};
