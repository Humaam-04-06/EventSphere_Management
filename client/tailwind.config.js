/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: '#E8602E',
        'accent-dark': '#340E00',
        'accent-soft': '#E8602E21',
        'brand-orange': '#E35927',
        'border-dark': '#302C2A',
        'border-mid': '#4E4A48',
        'surface-black': '#000000',
        'surface-dark': '#0C0C0C',
        'surface-card': '#180905',
        'cream-bg': '#FFF3EF',
        'cream-soft': '#FDEFEA',
      },
      fontFamily: {
        machina: ["'Neue Machina'", 'system-ui', '-apple-system', 'sans-serif'],
        manrope: ["'Manrope'", 'system-ui', '-apple-system', 'sans-serif'],
        caveat: ["'Cavet Brush'", 'cursive', 'sans-serif'],
      },
      animation: {
        'marquee-left': 'marquee-left 25s linear infinite',
      },
      keyframes: {
        'marquee-left': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
