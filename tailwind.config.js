/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#1e1e2f',
        'brand-focus': '#ff7171',
        'brand-break': '#4ade80'
      }
    },
  },
  plugins: [],
}
