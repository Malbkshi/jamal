/** @type {import('tailwindcss').Config} */
// Every colour and font resolves to a token declared in src/app/tokens.css (Hallmark Floor 1).
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: 'var(--gutter)', screens: { '2xl': 'var(--container)' } },
    extend: {
      colors: {
        brand: {
          50: 'var(--brand-50)',
          100: 'var(--brand-100)',
          200: 'var(--brand-200)',
          300: 'var(--brand-300)',
          400: 'var(--brand-400)',
          500: 'var(--brand-500)',
          600: 'var(--brand-600)',
          700: 'var(--brand-700)',
          800: 'var(--brand-800)',
          900: 'var(--brand-900)',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          soft: 'var(--color-ink-2)',
          muted: 'var(--color-muted)',
        },
        paper: {
          DEFAULT: 'var(--color-paper)',
          2: 'var(--color-paper-2)',
          3: 'var(--color-paper-3)',
        },
        surface: 'var(--color-surface)',
        cream: 'var(--color-paper)',
        blush: 'var(--color-paper-2)',
        line: 'var(--color-rule)',
        'field-edge': 'var(--color-field-edge)',
        accent: { DEFAULT: 'var(--color-accent)', ink: 'var(--color-accent-ink)' },
        gold: { DEFAULT: 'var(--color-gold)', light: 'var(--color-gold-light)' },
        night: { DEFAULT: 'var(--color-night)', ink: 'var(--color-night-ink)', muted: 'var(--color-night-muted)' },
        whatsapp: { DEFAULT: 'var(--color-whatsapp)', ink: 'var(--color-whatsapp-ink)' },
        error: { DEFAULT: 'var(--color-error)', paper: 'var(--color-error-paper)' },
        success: { DEFAULT: 'var(--color-success)', paper: 'var(--color-success-paper)' },
        white: 'var(--color-surface)',
      },
      fontFamily: {
        sans: ['var(--font-body)'],
        display: ['var(--font-display)'],
      },
      // Three weights in running use (F19): 400 body, 600 labels and controls, 700 display.
      fontWeight: { medium: '600', semibold: '600', bold: '700' },
      fontSize: {
        display: ['var(--text-display)', { lineHeight: '1.1' }],
        'display-s': ['var(--text-display-s)', { lineHeight: '1.15' }],
        section: ['var(--text-section)', { lineHeight: '1.15' }],
        title: ['var(--text-title)', { lineHeight: '1.3' }],
        lead: ['var(--text-lead)', { lineHeight: '1.6' }],
      },
      spacing: {
        'section-s': 'var(--section-gap-s)',
        section: 'var(--section-gap)',
        'section-l': 'var(--section-gap-l)',
      },
      borderRadius: { card: 'var(--radius-card)', xl2: 'var(--radius-card)' },
      boxShadow: { soft: 'var(--shadow-card)', lift: 'var(--shadow-card)' },
      transitionTimingFunction: { out: 'var(--ease-out)' },
      transitionDuration: { micro: '120ms', short: '220ms' },
    },
  },
  plugins: [],
};
