/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#667eea',
          light: '#7c94f8',
          dark: '#5a6fd6',
        },
        secondary: '#764ba2',
        accent: '#f093fb',
        dark: {
          primary: '#0f0f1a',
          secondary: '#1a1a2e',
          tertiary: '#16213e',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
