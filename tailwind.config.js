/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        'ink': {
          900: '#1C140C',
          800: '#1C140C',
          700: '#4A3725',
        },
        'parchment': {
          light: '#F6F1E6',
          dark: '#EFE4CF',
        },
        'accent': '#2E4B3F',
      },
      fontFamily: {
        title: ["Cinzel", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        serif: ["Source Serif 4", "serif"],
      },
    },
  },
  plugins: [],
};
