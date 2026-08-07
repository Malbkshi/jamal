import type { Config } from "tailwindcss";

/**
 * Design system: warm editorial neutrals with a refined rose accent.
 * Semantic colours resolve through CSS variables so light/dark share one scale.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic tokens — see globals.css for the light/dark values.
        bg: "rgb(var(--c-bg) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        raised: "rgb(var(--c-raised) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        faint: "rgb(var(--c-faint) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)",
        brand: {
          DEFAULT: "rgb(var(--c-brand) / <alpha-value>)",
          soft: "rgb(var(--c-brand-soft) / <alpha-value>)",
          strong: "rgb(var(--c-brand-strong) / <alpha-value>)",
          contrast: "rgb(var(--c-brand-contrast) / <alpha-value>)",
        },
        accent: "rgb(var(--c-accent) / <alpha-value>)",

        // Fixed scales, for gradients and decorative work.
        sand: {
          50: "#FBF8F6",
          100: "#F5F0EB",
          200: "#EBE2D9",
          300: "#DCCEC1",
          400: "#C4B0A0",
          500: "#A79180",
          600: "#8A7364",
          700: "#6B584C",
          800: "#4A3D35",
          900: "#2A231E",
        },
        rose: {
          50: "#FDF5F6",
          100: "#FAE9EC",
          200: "#F4D3D9",
          300: "#E9AEBA",
          400: "#DA8295",
          500: "#C55E76",
          600: "#A9455D",
          700: "#8A354A",
          800: "#672838",
          900: "#451B26",
        },
      },
      fontFamily: {
        sans: ["var(--font-ibm-plex)", "var(--font-cairo)", "system-ui", "sans-serif"],
        display: ["var(--font-cairo)", "var(--font-ibm-plex)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Fluid editorial scale.
        //
        // Arabic needs far looser leading than a Latin display scale: ascenders
        // (hamza, shadda) and descenders (ي، ج) collide below ~1.3, and negative
        // tracking crowds the joins of a connected script — so leading is
        // generous and letter-spacing stays at normal throughout.
        "display-lg": ["clamp(2.25rem, 1.5rem + 3.2vw, 4rem)", { lineHeight: "1.34" }],
        display: ["clamp(1.9rem, 1.35rem + 2.4vw, 3rem)", { lineHeight: "1.36" }],
        headline: ["clamp(1.5rem, 1.15rem + 1.5vw, 2.25rem)", { lineHeight: "1.42" }],
        title: ["clamp(1.15rem, 1rem + 0.7vw, 1.5rem)", { lineHeight: "1.55" }],
        lede: ["clamp(1.02rem, 0.94rem + 0.4vw, 1.2rem)", { lineHeight: "1.95" }],
      },
      spacing: {
        gutter: "clamp(1.25rem, 0.6rem + 2.6vw, 3.5rem)",
        section: "clamp(4rem, 2.5rem + 6vw, 8rem)",
      },
      maxWidth: {
        prose: "68ch",
        shell: "80rem",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(42 35 30 / 0.04), 0 8px 24px -12px rgb(42 35 30 / 0.12)",
        lift: "0 2px 4px rgb(42 35 30 / 0.05), 0 24px 48px -24px rgb(42 35 30 / 0.22)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        marquee: "marquee 38s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
