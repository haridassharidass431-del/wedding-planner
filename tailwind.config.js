/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        plum: {
          50: '#fbf7fe',
          100: '#f5ecfc',
          200: '#ebdaf9',
          300: '#dcbeee',
          400: '#c59be0',
          500: '#ab75cd',
          600: '#8e52b3',
          700: '#753e96',
          800: '#5c3176',
          900: '#3b0764',
          950: '#23023e',
        },
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
          950: '#422006',
        },
        haventra: {
          bg: '#ffffff',
          soft: '#faf7fc',
          muted: '#f3eef8',
          card: '#ffffff',
          dark: '#1d0233',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 2px 12px -2px rgba(59, 7, 100, 0.06)',
        'card': '0 4px 20px -2px rgba(59, 7, 100, 0.08)',
        'hover': '0 10px 25px -4px rgba(59, 7, 100, 0.12), 0 4px 6px -2px rgba(59, 7, 100, 0.05)',
        'gold': '0 4px 14px 0 rgba(202, 138, 4, 0.25)',
      }
    },
  },
  plugins: [],
}
