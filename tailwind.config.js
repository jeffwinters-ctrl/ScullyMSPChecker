/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#C0392B',
        charcoal: '#1E2832',
        slate: '#2C3E50',
        midgray: '#5D6D7E',
        blue: '#2E86C1',
        teal: '#117A65',
        orange: '#D35400',
        green: '#1E8449',
        light: '#ECF0F1',
        vlight: '#F8F9FA',
      },
      width: {
        sidebar: '252px',
      },
      fontFamily: {
        sans: ['-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
