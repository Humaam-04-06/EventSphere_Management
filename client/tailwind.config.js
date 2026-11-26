/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        app: "rgb(var(--rgb-bg-app) / <alpha-value>)",
        sidebar: "rgb(var(--rgb-bg-sidebar) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--rgb-bg-surface) / <alpha-value>)",
          hover: "rgb(var(--rgb-bg-surface-hover) / <alpha-value>)",
          deep: "rgb(var(--rgb-bg-surface-deep) / <alpha-value>)",
          input: "rgb(var(--rgb-bg-input) / <alpha-value>)",
        },
        border: {
          subtle: "rgb(var(--rgb-border-subtle) / <alpha-value>)",
          focus: "rgb(var(--rgb-border-focus) / <alpha-value>)",
        },
        subtle: "rgb(var(--rgb-border-subtle) / <alpha-value>)",
        focus: "rgb(var(--rgb-border-focus) / <alpha-value>)",
        ink: {
          primary: "rgb(var(--rgb-text-primary) / <alpha-value>)",
          secondary: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
          muted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
        },
        "on-brand": "rgb(var(--rgb-text-on-brand) / <alpha-value>)",
        "on-status": "rgb(var(--rgb-text-on-status) / <alpha-value>)",
        "on-sage": "rgb(var(--rgb-text-on-sage) / <alpha-value>)",
        "on-camel": "rgb(var(--rgb-text-on-camel) / <alpha-value>)",
        brand: {
          DEFAULT: "rgb(var(--rgb-color-primary) / <alpha-value>)",
          hover: "rgb(var(--rgb-color-primary-hover) / <alpha-value>)",
          deep: "rgb(var(--rgb-color-primary-deep) / <alpha-value>)",
          accent: "rgb(var(--rgb-color-accent) / <alpha-value>)",
        },
        sage: {
          DEFAULT: "rgb(var(--rgb-color-sage) / <alpha-value>)",
          hover: "rgb(var(--rgb-color-sage-hover) / <alpha-value>)",
        },
        camel: "rgb(var(--rgb-color-camel) / <alpha-value>)",
        salmon: "rgb(var(--rgb-color-salmon) / <alpha-value>)",
        "bronze-ink": "rgb(var(--rgb-color-bronze-ink) / <alpha-value>)",
        "coral-ink": "rgb(var(--rgb-color-coral-ink) / <alpha-value>)",
        status: {
          available: "rgb(var(--rgb-status-available) / <alpha-value>)",
          "available-hover": "rgb(var(--rgb-status-available-hover) / <alpha-value>)",
          pending: "rgb(var(--rgb-status-pending) / <alpha-value>)",
          occupied: "rgb(var(--rgb-status-occupied) / <alpha-value>)",
          danger: "rgb(var(--rgb-status-danger) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["'Mona Sans Variable'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        display: ["'Mona Sans Variable'", "'Brier'", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
        mona: ["'Mona Sans Variable'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        brier: ["'Brier'", "sans-serif"],
      },
      boxShadow: {
        input:
          "0px 2px 3px -1px rgba(0, 0, 0, 0.1), 0px 1px 0px 0px rgba(25, 28, 33, 0.02), 0px 0px 0px 1px rgba(25, 28, 33, 0.08)",
      },
      transitionDuration: {
        400: "400ms",
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        moveHorizontal: {
          '0%': { transform: 'translateX(-50%) translateY(-10%)' },
          '50%': { transform: 'translateX(50%) translateY(10%)' },
          '100%': { transform: 'translateX(-50%) translateY(-10%)' },
        },
        moveVertical: {
          '0%': { transform: 'translateY(-50%)' },
          '50%': { transform: 'translateY(50%)' },
          '100%': { transform: 'translateY(-50%)' },
        },
        moveInCircle: {
          '0%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(180deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.2s infinite ease-in-out',
        first: 'moveVertical 30s ease infinite',
        second: 'moveInCircle 20s reverse infinite',
        third: 'moveInCircle 40s linear infinite',
        fourth: 'moveHorizontal 40s ease infinite',
        fifth: 'moveInCircle 20s ease infinite',
      },
    },
  },
  plugins: [],
};
