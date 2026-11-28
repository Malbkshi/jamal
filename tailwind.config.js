/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        // Taken from the Manal Al Jamal logo: magenta + charcoal, on warm blush
        brand: {
          50: '#FCF1F6',
          100: '#F9E3EE',
          200: '#F2C4DA',
          300: '#E796BC',
          400: '#D7619A',
          500: '#C2347D',
          600: '#A82568',
          700: '#8A1D55',
          800: '#6B1843',
          900: '#4A112F',
        },
        ink: {
          DEFAULT: '#2E2A2D',
          soft: '#55505A',
          muted: '#86808A',
        },
        cream: '#FBF6F3',
        blush: '#F5E6E8',
        line: '#EADCDF',
        gold: { DEFAULT: '#B08A4E', light: '#E9D9B8' },
      },
      fontFamily: {
        sans: ['var(--font-plex)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-plex)', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(46,42,45,.04), 0 8px 24px -8px rgba(46,42,45,.10)',
        lift: '0 2px 4px rgba(46,42,45,.05), 0 20px 40px -16px rgba(138,29,85,.25)',
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
};

